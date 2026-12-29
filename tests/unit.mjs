// Fast checks with no dependencies. Cloudflare runs these as the build step
// (wrangler.jsonc → build.command), so a failing test stops the deploy.
//
//   npm test

import { readFileSync, mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
// Cloudflare's builder may run an older Node without a global crypto (the Worker
// itself always has one): give the tests the same Web Crypto.
if (!globalThis.crypto) globalThis.crypto = (await import("node:crypto")).webcrypto;
import { COUNTRIES } from "../public/countries.js";
import { buildPrompt, cleanProfile, MENU_SCHEMA } from "../src/prompt.js";
import { cleanDeals, forgetDeals } from "../src/deals.js";
import { usableDeals, hasCard, countDeals, minPromos } from "../public/deal-rules.js";
import { reconcile, findDeal } from "../public/reconcile.js";
import { SHARED, BREAKFASTS, BY_COUNTRY, dishesFor, fitsDiet, inSeason, checkDishes, WIKI, cuisineOf, emojiFor, findDish } from "../public/dishes.js";

let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; console.error(`✗ ${name}\n    ${e.message}`); }
}
async function atest(name, fn) {
  try { await fn(); passed++; } catch (e) { failed++; console.error(`✗ ${name}\n    ${e.message}`); }
}
function ok(cond, msg) { if (!cond) throw new Error(msg); }
const root = new URL("../", import.meta.url);

// ---------- countries ----------
test("every country has a name, currency, budget, time zones and stores", () => {
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    ok(c.name && /^[A-Z]{3}$/.test(c.currency), `${cc}: name or currency`);
    ok(c.budget > 0, `${cc}: budget`);
    ok(Array.isArray(c.timezones) && c.timezones.length, `${cc}: time zones`);
    ok(Object.keys(c.stores).length >= 3, `${cc}: stores`);
  }
});

// ---------- the deals database ----------
test("deals.json is well-formed: known stores, real prices, sources and dates", () => {
  const db = JSON.parse(readFileSync(new URL("public/data/deals.json", root), "utf8"));
  ok(db.stores && typeof db.stores === "object", "no stores");
  for (const [key, list] of Object.entries(db.stores)) {
    const [cc, store] = key.split("/");
    ok(COUNTRIES[cc]?.stores && store in COUNTRIES[cc].stores, `unknown store ${key}`);
    for (const d of list) {
      ok(typeof d.item === "string" && d.item, `${key}: item without a name`);
      ok(typeof d.price === "number" && d.price > 0, `${key}: ${d.item} has no price`);
      ok(/^https?:\/\//.test(d.source || ""), `${key}: ${d.item} has no source`);
      ok(!d.validTo || /^\d{4}-\d{2}-\d{2}$/.test(d.validTo), `${key}: ${d.item} bad date`);
    }
  }
});

test("deal sources file exists for the weekly research", () => {
  ok(existsSync(new URL("research/deal-sources.md", root)), "research/deal-sources.md missing");
});

// ---------- deals logic ----------
test("cleanDeals keeps only sourced, current deals for known stores", () => {
  const out = cleanDeals({
    Lidl: [
      { item: "Good", price: 1.5, was: 2, validTo: "2099-01-01", source: "https://x.be" },
      { item: "No source", price: 1 },
      { item: "Expired", price: 1, validTo: "2000-01-01", source: "https://x.be" },
      { item: "Free", price: 0, source: "https://x.be" },
    ],
    Nowhere: [{ item: "Unknown store", price: 1, source: "https://x.be" }],
  }, "BE", "2026-11-14");
  ok(Object.keys(out).join() === "Lidl", "wrong stores kept");
  ok(out.Lidl.length === 1 && out.Lidl[0].item === "Good", "wrong deals kept");
});

const BE = (stores, cards = [], otherCards = "") => ({ country: "BE", stores, cards, otherCards });
test("usable deals: dropped once they end before the day they shop", () => {
  const out = usableDeals({ stores: { "BE/Lidl": [{ item: "a", validTo: "2026-11-15" }, { item: "b", validTo: "2026-11-16" }, { item: "c" }], "BE/Aldi": [{ item: "d", validTo: "2026-11-14" }] } }, BE(["Lidl", "Aldi"]), "2026-11-16", "2026-11-22");
  ok(out.Lidl.map((d) => d.item).sort().join() === "b,c", "wrong Lidl deals");
  ok(!out.Aldi, "empty store not removed");
});
test("usable deals on a Saturday for next week: this week's deals still count (bought now)", () => {
  // Saturday 12 Dec planning Mon 14–Sun 20: next week's deals aren't out yet
  const deals = { stores: { "BE/Lidl": [{ item: "until sat", validTo: "2026-12-12" }, { item: "ended fri", validTo: "2026-12-11" }] } };
  ok(usableDeals(deals, BE(["Lidl"]), "2026-12-12", "2026-12-20").Lidl?.map((d) => d.item).join() === "until sat", "Saturday's deal not offered");
  ok(!usableDeals(deals, BE(["Lidl"]), "2026-12-14", "2026-12-20").Lidl, "shopping on Monday can't use Saturday's deal");
});
test("usable deals: card-only deals only with that card (ticked or typed), biggest saving first", () => {
  const deals = { stores: { "BE/Delhaize": [
    { item: "plain", price: 2, was: 2.5 }, { item: "card", price: 1, was: 4, card: "Delhaize SuperPlus" }] } };
  ok(usableDeals(deals, BE(["Delhaize"]), "2026-12-12", "2026-12-20").Delhaize.map((d) => d.item).join() === "plain", "card deal offered without the card");
  ok(usableDeals(deals, BE(["Delhaize"], ["Delhaize SuperPlus"]), "2026-12-12", "2026-12-20").Delhaize.map((d) => d.item).join() === "card,plain", "not sorted by saving");
  ok(hasCard({ card: "Delhaize SuperPlus" }, [], "superplus, delhaize superplus"), "typed card not recognised");
  ok(countDeals({ a: [1, 2], b: [3] }) === 3 && minPromos(2) === 2 && minPromos(30) === 4, "counts wrong");
});

test("the validator writes a clean database and keeps other countries", () => {
  const dir = mkdtempSync(join(tmpdir(), "deals-"));
  const out = join(dir, "deals.json"), research = join(dir, "research.json");
  writeFileSync(out, JSON.stringify({ stores: { "FR/Lidl": [{ item: "kept", price: 1, validTo: "2099-01-01", source: "https://x.fr" }], "BE/Colruyt": [{ item: "Spruitjes", price: 2.29, validTo: "2099-01-01", source: "https://x.be" }], "BE/Aldi": [{ item: "expired", price: 1, validTo: "2000-01-01", source: "https://x.be" }] }, countries: { FR: { at: "x", found: 1 } } }));
  writeFileSync(research, JSON.stringify({ BE: { Lidl: [{ item: "Kip", price: 4, was: 6, validTo: "2099-01-01", source: "https://x.be" }, { item: "bad", price: 1 }] } }));
  execFileSync(process.execPath, [new URL("scripts/validate-deals.mjs", root).pathname, research], { env: { ...process.env, DEALS_OUT: out }, stdio: "pipe" });
  const db = JSON.parse(readFileSync(out, "utf8"));
  ok(db.stores["BE/Lidl"]?.length === 1, "BE deal not written");
  ok(db.stores["FR/Lidl"]?.[0].item === "kept", "FR deals not kept");
  ok(db.stores["BE/Colruyt"]?.[0].item === "Spruitjes", "a store the research skipped lost its valid deals");
  ok(!db.stores["BE/Aldi"], "expired deals kept");
});

// ---------- the menu prompt ----------
const profile = cleanProfile({ country: "BE", stores: ["Lidl", "Nowhere"], cards: ["Lidl Plus"], people: 1, budget: 50, meals: ["Dinner"], priority: "budget" });
const deals = { stores: { "BE/Lidl": [{ item: "Zalmfilet", price: 3.99, was: 5.49, validTo: "2026-11-21", source: "https://x" }], "BE/Aldi": [{ item: "Not mine", price: 1, source: "https://x" }] } };
const prompt = buildPrompt(profile, ["Mon 16", "Tue 17"], deals, null);

test("budget first makes the budget a hard limit", () => {
  const p = buildPrompt({ ...profile, priority: "budget", budget: 60 }, ["Mon 16"], deals, null);
  ok(/HARD LIMIT[^\n]*at most €60/.test(p), "no hard budget limit in the prompt");
});
test("leftovers from last week reach the prompt", () => {
  const p = buildPrompt(profile, ["Mon 16"], deals, null, "About 600 g rice, 2 leeks");
  ok(/Left over from last week[^\n]*: About 600 g rice, 2 leeks/.test(p), "leftovers missing");
  ok(/Left over from last week[^\n]*: nothing listed/.test(buildPrompt(profile, ["Mon 16"], deals, null)), "empty leftovers not marked");
});
test("cleanProfile drops unknown stores and keeps limits", () => {
  ok(profile.stores.join() === "Lidl", "unknown store kept");
  ok(cleanProfile({ people: 99, budget: 1e9 }).people === 8, "people not capped");
});
test("the prompt lists the days, the person's deals only, and the budget rules", () => {
  ok(prompt.includes("only these: Mon 16, Tue 17"), "days missing");
  ok(prompt.includes("Zalmfilet") && !prompt.includes("Not mine"), "wrong deals in prompt");
  ok(!prompt.includes("https://x"), "source links leaked into prompt");
  ok(prompt.includes("PRIORITY: BUDGET") && prompt.includes("one person"), "budget rules missing");
});
test("quality prompts don't demand staying under budget", () => {
  const q = buildPrompt(cleanProfile({ ...profile, priority: "quality" }), ["Mon 16"], deals, null);
  ok(q.includes("PRIORITY: QUALITY") && !q.includes("Stay under the budget"), "quality rules wrong");
});
test("change requests carry the current menu and the edits", () => {
  const c = buildPrompt(profile, ["Mon 16"], deals, { edits: "no salmon", previous: '{"days":[]}' });
  ok(c.includes('"no salmon"') && c.includes("THEIR CURRENT MENU"), "change block missing");
});

test("the menu schema requires every part the app reads", () => {
  ok(MENU_SCHEMA.required.join() === "mood,highlights,days,snack,shopping,notes,storeNote,usedUp,leftovers", "top-level fields");
  const item = MENU_SCHEMA.properties.shopping.items.properties.items.items;
  ok(item.required.includes("price") && item.required.includes("promo"), "item fields");
  const walk = (s) => { if (s.type === "object") { ok(s.additionalProperties === false, "additionalProperties must be false"); Object.values(s.properties).forEach(walk); } if (s.items) walk(s.items); };
  walk(MENU_SCHEMA);
});

// ---------- promo checking ----------
test("promo items get their end date from the real deal; invented promos lose the mark", () => {
  const d = { stores: { "BE/Lidl": [{ item: "Gerookte Noorse zalm", price: 1.99, validTo: "2026-11-21" }] } };
  const plan = { shopping: [{ store: "Lidl", items: [
    { item: "Smoked salmon", deal: "Gerookte Noorse zalm", promo: true, until: "2026-12-01" },
    { item: "Made-up deal", promo: true, until: "2026-11-19" },
    { item: "Rice", promo: false },
  ] }] };
  reconcile(plan, d, "BE");
  const [a, b, c] = plan.shopping[0].items;
  ok(a.promo && a.until === "2026-11-21", "real deal not matched");
  ok(!b.promo && !b.until, "invented promo kept");
  ok(!c.promo, "regular item changed");
});
test("savings come only from deals with a regular price, times the packs bought", () => {
  const d = { stores: { "BE/Lidl": [{ item: "Zalmfilet", price: 3.99, was: 5.49 }, { item: "Paprika", price: 0.59 }] } };
  const plan = { shopping: [{ store: "Lidl", items: [
    { item: "Salmon", deal: "Zalmfilet", price: 7.98, promo: true },
    { item: "Peppers", deal: "Paprika", price: 0.59, promo: true },
  ] }] };
  reconcile(plan, d, "BE");
  const [a, b] = plan.shopping[0].items;
  ok(a.saved === 3, `two packs should save 3.00, got ${a.saved}`);
  ok(!b.saved, "saving invented without a regular price");
});
test("deals match by name even without the deal field", () => {
  ok(findDeal({ item: "Paprikamix 3 stuks" }, [{ item: "Paprikamix" }]), "no match");
  ok(!findDeal({ item: "Chicken" }, [{ item: "Kippenwokreepjes" }]), "false match");
});

// ---------- calendar file ----------
const { fold, splitMeal } = await import("../public/export.js");
test("meals split into a dish name and its ingredients", () => {
  const a = splitMeal("Salmon with lemon rice: salmon fillets (250 g), basmati rice (150 g), lemon and spinach (200 g)");
  ok(a.name === "Salmon with lemon rice" && a.items.length === 4 && a.items[0] === "salmon fillets (250 g)", JSON.stringify(a));
  const b = splitMeal("Lentil soup with carrots and cumin");
  ok(b.name === "Lentil soup" && b.items.join() === "carrots,cumin", "older one-sentence meals: " + JSON.stringify(b));
  ok(splitMeal("—").items.length === 0, "no meal");
});
test("long calendar lines are folded without breaking accents or emoji", () => {
  const line = "SUMMARY:Dinner: " + "Gratin dauphinois 🥔 à la crème fraîche, salade d'endives ".repeat(4);
  const parts = fold(line).split("\r\n");
  const enc = new TextEncoder();
  ok(parts.every((p) => enc.encode(p).length <= 75), "a line is longer than 75 bytes");
  ok(parts.slice(1).every((p) => p.startsWith(" ")), "continuation lines must start with a space");
  ok(parts.map((p, i) => (i ? p.slice(1) : p)).join("") === line, "folding changed the text");
});

// ---------- deals that start later ----------
test("usable deals: dropped if they only start after the planned days", () => {
  const out = usableDeals({ stores: { "BE/Lidl": [{ item: "now", validFrom: "2026-11-16" }, { item: "thu", validFrom: "2026-11-19" }, { item: "next week", validFrom: "2026-11-23" }] } }, BE(["Lidl"]), "2026-11-16", "2026-11-22");
  ok(out.Lidl.map((d) => d.item).join() === "now,thu", "wrong deals kept");
});
test("the prompt: deals first for budget, only usable deals, and a buy-by rule for deals ending early", () => {
  const deals = { stores: { "BE/Lidl": [{ item: "Kipfilet", price: 5, was: 8, validTo: "2026-12-12" }, { item: "Zalm", price: 4, card: "Lidl Plus" }] } };
  const p = cleanProfile({ country: "BE", stores: ["Lidl"], meals: ["Dinner"] });
  const txt = buildPrompt(p, ["Mon 14"], deals, null, "", { start: "2026-12-14", shopFrom: "2026-12-12", end: "2026-12-20" });
  ok(txt.includes('"item":"Kipfilet"') && txt.includes('"off":"38%"'), "usable deal missing or without saving");
  ok(!txt.includes(`"item":"Zalm"`), "card-only deal offered without the card");
  ok(/use at least 1 of them/.test(txt) && /A menu without promotions is wrong/.test(txt), "deals-first rule missing");
  ok(/end before the week starts: they must be bought by then/.test(txt), "buy-by rule missing");
  const monday = buildPrompt(p, ["Mon 14"], deals, null, "", { start: "2026-12-14", shopFrom: "2026-12-14", end: "2026-12-20" });
  ok(/None available/.test(monday) && !/A menu without promotions is wrong/.test(monday), "no-deals week handled wrong");
});
test("the prompt gives each deal's start date and says to use it only from then", () => {
  const p = buildPrompt(profile, ["Mon 16"], { stores: { "BE/Lidl": [{ item: "Zalmfilet", price: 3.99, validFrom: "2026-11-19", validTo: "2026-11-21" }] } }, null);
  ok(p.includes('"validFrom":"2026-11-19"'), "start date missing");
  ok(/only be bought from that day/.test(p), "start-date rule missing");
});
test("promo items get their start date from the real deal", () => {
  const plan = { shopping: [{ store: "Lidl", items: [{ item: "Salmon", deal: "Zalmfilet", promo: true }] }] };
  reconcile(plan, { stores: { "BE/Lidl": [{ item: "Zalmfilet", price: 3.99, validFrom: "2026-11-19" }] } }, "BE");
  ok(plan.shopping[0].items[0].from === "2026-11-19", "start date not set");
});

// ---------- the dish database ----------
const ALL_DISHES = [...SHARED, ...BREAKFASTS, ...Object.values(BY_COUNTRY).flat()];
test("every dish is complete, with a unique id", () => {
  const ids = new Set();
  for (const d of ALL_DISHES) {
    ok(d.id && !ids.has(d.id), `duplicate or missing id: ${d.id}`); ids.add(d.id);
    ok(d.name && d.style && d.main, `${d.id}: name, style and main are needed`);
    ok(!d.name.includes(","), `${d.id}: no commas in a dish name (menus write "Dish name: ingredients")`);
    ok(/^[BLD]+$/.test(d.meals), `${d.id}: meals must be B, L and/or D`);
    ok(["vegan", "veg", "fish", "meat"].includes(d.kind), `${d.id}: unknown kind ${d.kind}`);
    ok(Number.isInteger(d.min) && d.min > 0 && d.min <= 240, `${d.id}: bad time`);
    ok(!d.season || ["cold", "warm"].includes(d.season), `${d.id}: bad season`);
    ok(!(d.pork && d.kind !== "meat"), `${d.id}: pork in a dish that isn't meat`);
  }
});
test("every country has its own classics, and the same countries as the app", () => {
  ok(Object.keys(BY_COUNTRY).sort().join() === Object.keys(COUNTRIES).sort().join(), "country lists differ");
  for (const [cc, list] of Object.entries(BY_COUNTRY)) {
    ok(list.length >= 15, `${cc}: only ${list.length} classics`);
    ok(list.every((d) => d.id.startsWith(cc.toLowerCase() + "-")), `${cc}: ids should start with ${cc.toLowerCase()}-`);
  }
});
test("every country and diet has enough dishes in every season", () => {
  for (const cc of Object.keys(COUNTRIES)) for (const month of [1, 7]) {
    const has = (diet, meal) => dishesFor(cc).filter((d) => d.meals.includes(meal) && fitsDiet(d, diet) && inSeason(d, month)).length;
    for (const [diet, need] of [[[], 25], [["Vegetarian"], 12], [["Vegan"], 7], [["Pescatarian"], 15], [["No pork"], 20]])
      ok(has(diet, "D") >= need, `${cc} month ${month} ${diet.join() || "any"}: ${has(diet, "D")} dinners, want ${need}`);
    ok(has(["Vegan"], "B") >= 3 && has(["Vegan"], "L") >= 7, `${cc}: too few vegan breakfasts or lunches`);
  }
});

test("the prompt lists the dishes that fit: diet, season, never again, favourites", () => {
  const p = cleanProfile({ country: "BE", stores: ["Lidl"], meals: ["Dinner"], diet: ["Pescatarian"], fav: ["be-vis-waterzooi", "made-up"], never: ["x-dal"] });
  ok(p.fav.join() === "be-vis-waterzooi", "unknown favourite kept");
  const winter = buildPrompt(p, ["Mon 30"], { stores: {} }, null, "", "2026-11-30");
  ok(winter.includes("★ be-vis-waterzooi | Fish waterzooi"), "favourite not starred");
  ok(winter.includes("be-mussels") && !winter.includes("be-stoofvlees"), "pescatarian filter wrong");
  ok(!winter.includes("x-dal"), "a never-again dish was offered");
  ok(!winter.includes("be-asperges"), "asparagus offered in November");
  ok(!winter.includes("b-porridge"), "breakfasts offered when only dinner is planned");
  const summer = buildPrompt(p, ["Mon 1"], { stores: {} }, null, "", "2026-06-01");
  ok(summer.includes("be-asperges") && !summer.includes("be-mussels"), "summer dishes wrong");
  ok(/Every breakfast, lunch and dinner is a dish from the list/.test(winter), "dish rule missing");
  ok(/whenever one of a favourite's defining ingredients is on promotion/.test(winter), "favourites-on-promotion rule missing");
});
test("No pork leaves out dishes with pork", () => {
  const p = cleanProfile({ country: "BE", stores: ["Lidl"], meals: ["Dinner"], diet: ["No pork"] });
  const txt = buildPrompt(p, ["Mon 30"], { stores: {} }, null, "", "2026-11-30");
  ok(!txt.includes("be-stoemp |") && txt.includes("be-stoofvlees"), "pork filter wrong");
});
test("menus carry a dish id per meal", () => {
  const day = MENU_SCHEMA.properties.days.items;
  for (const k of ["breakfastDish", "lunchDish", "dinnerDish"]) ok(day.required.includes(k), `${k} missing from the schema`);
});
test("dish ids the list doesn't know are dropped from a menu", () => {
  const plan = { days: [{ dinnerDish: "be-waterzooi", lunchDish: "invented-thing", breakfastDish: "" }] };
  ok(checkDishes(plan) === 1 && plan.days[0].dinnerDish === "be-waterzooi" && plan.days[0].lunchDish === "", "wrong ids kept or dropped");
});

test("recipe browser data: Wikipedia titles point at real dishes, every dish has a cuisine and a tile", () => {
  for (const id of Object.keys(WIKI)) ok(findDish(id), `WIKI has an unknown dish: ${id}`);
  for (const d of ALL_DISHES) {
    ok(cuisineOf(d) && !/^(Classic|Weeknight)/.test(cuisineOf(d)), `${d.id}: cuisine "${cuisineOf(d)}"`);
    ok(emojiFor(d) !== "🍽️", `${d.id}: no fitting tile emoji`);
  }
});

// ---------- the Worker, with fake storage and a fake Claude ----------
const { default: worker } = await import("../src/worker.js");
const dealsFile = JSON.stringify({ updated: "2026-11-15", countries: { BE: { at: "x", found: 1 }, FR: { at: "y", found: 1 } },
  stores: { "BE/Lidl": [{ item: "Zalmfilet", price: 3.99, source: "https://x" }], "FR/Lidl": [{ item: "Saumon", price: 4.99, source: "https://x" }] } });
function fakeEnv(extra = {}) {
  const kv = new Map(), writes = [];
  return {
    kv, writes, ANTHROPIC_API_KEY: "test", MENUS_PER_VISITOR_PER_DAY: "2", MENUS_PER_DAY_TOTAL: "100",
    MENU_KV: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { writes.push(k); kv.set(k, v); }, delete: async (k) => { kv.delete(k); } },
    ASSETS: { fetch: async () => new Response(dealsFile) },
    ...extra,
  };
}
// Runs the Worker's background work (counting, logging) before the test checks it.
const pending = [];
const ctx = { waitUntil: (p) => pending.push(p) };
const settle = async (res) => { await res.text().catch(() => {}); await Promise.all(pending.splice(0)); return res; };
const goodMenu = JSON.stringify({ days: [{ day: "Mon 16" }], shopping: [{ store: "Lidl", items: [{ item: "Rice", price: 2, promo: false }] }] });
const sse = (...events) => events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("");
const textEvent = (t) => ({ type: "content_block_delta", delta: { type: "text_delta", text: t } });
const menuRequest = () => new Request("https://menu.test/api/menu", { method: "POST", headers: { "cf-connecting-ip": "1.2.3.4" },
  body: JSON.stringify({ profile: { country: "BE", stores: ["Lidl"] }, days: ["Mon 16"], start: "2026-11-16", end: "2026-11-16" }) });
async function withClaude(status, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = async () => status === 200 ? new Response(sse(textEvent(goodMenu)), { status })
    : typeof status === "string" ? new Response(status) : new Response("{}", { status });
  try { return await settle(await fn()); } finally { globalThis.fetch = real; }
}

await atest("a menu Claude couldn't write doesn't use up the visitor's daily limit", async () => {
  const env = fakeEnv();
  for (let n = 0; n < 3; n++) {
    const res = await withClaude(529, () => worker.fetch(menuRequest(), env, ctx));
    ok(res.status === 502, `failed try ${n + 1} should report an error, got ${res.status}`);
  }
  ok(!env.writes.length, "a failed try was counted");
  ok((await withClaude(200, () => worker.fetch(menuRequest(), env, ctx))).status === 200, "a menu after failed tries was refused");
  ok((await withClaude(200, () => worker.fetch(menuRequest(), env, ctx))).status === 200, "second menu refused");
  const third = await withClaude(200, () => worker.fetch(menuRequest(), env, ctx));
  ok(third.status === 429, `the daily limit (2) wasn't applied, got ${third.status}`);
});

await atest("a menu that breaks off mid-stream doesn't use up the visitor's daily limit", async () => {
  const env = fakeEnv();
  const broken = sse(textEvent('{"days":[{"day":"Mon'), { type: "message_delta", delta: { stop_reason: "max_tokens" } });
  for (let n = 0; n < 3; n++) await withClaude(broken, () => worker.fetch(menuRequest(), env, ctx));
  ok(![...env.kv.keys()].some((k) => k.startsWith("count:") && !k.endsWith(":all")), "a broken menu was counted for the visitor");
  ok(Number(env.kv.get([...env.kv.keys()].find((k) => k.endsWith(":all")))) === 3, "the overall spending cap should still count every call");
});

await atest("the app's budget fix-ups carry a ticket and don't count as new menus", async () => {
  const env = fakeEnv({ MENUS_PER_VISITOR_PER_DAY: "10" });
  const first = await withClaude(200, () => worker.fetch(menuRequest(), env, ctx));
  const ticket = first.headers.get("x-menu-ticket");
  ok(/^[a-f0-9]{24}$/.test(ticket || ""), "no ticket on a new menu");
  const fixUp = () => new Request("https://menu.test/api/menu", { method: "POST", headers: { "cf-connecting-ip": "1.2.3.4" },
    body: JSON.stringify({ profile: { country: "BE", stores: ["Lidl"] }, days: ["Mon 16"], edits: "HARD BUDGET: trim it", previous: JSON.parse(goodMenu), ticket }) });
  for (let n = 0; n < 2; n++) {
    const res = await withClaude(200, () => worker.fetch(fixUp(), env, ctx));
    ok(res.status === 200 && !res.headers.get("x-menu-ticket"), `fix-up ${n + 1} refused or given a new ticket`);
  }
  const ipKey = [...env.kv.keys()].find((k) => k.startsWith("count:") && !k.endsWith(":all"));
  ok(env.kv.get(ipKey) === "1", `one menu and two fix-ups should count once, counted ${env.kv.get(ipKey)}`);
  // a third use of the ticket is a normal request again: it counts
  await withClaude(200, () => worker.fetch(fixUp(), env, ctx));
  ok(env.kv.get(ipKey) === "2", "a used-up ticket still skipped counting");
  // a made-up ticket counts as a new menu
  const fake = new Request("https://menu.test/api/menu", { method: "POST", headers: { "cf-connecting-ip": "1.2.3.4" },
    body: JSON.stringify({ profile: { country: "BE", stores: ["Lidl"] }, days: ["Mon 16"], ticket: "0".repeat(24) }) });
  await withClaude(200, () => worker.fetch(fake, env, ctx));
  ok(env.kv.get(ipKey) === "3", "a made-up ticket skipped counting");
});

await atest("calendar links are rate limited per visitor", async () => {
  let calls = 0;
  const env = fakeEnv({ CALENDAR_LIMIT: { limit: async () => ({ success: ++calls <= 5 }) } });
  const post = () => worker.fetch(new Request("https://menu.test/api/calendar", { method: "POST", body: "BEGIN:VCALENDAR\r\nEND:VCALENDAR" }), env, ctx);
  for (let n = 0; n < 5; n++) ok((await post()).status === 200, "a normal calendar link was refused");
  ok((await post()).status === 429, "the 6th link in a minute wasn't refused");
  ok(env.writes.length === 5, "a refused link was still written");
});

await atest("the app gets one country's deals, cacheable; the admin gets all, fresh", async () => {
  const env = fakeEnv();
  const one = await worker.fetch(new Request("https://menu.test/api/deals?country=BE"), env, ctx);
  const body = await one.json();
  ok(Object.keys(body.stores).join() === "BE/Lidl" && Object.keys(body.countries).join() === "BE", "other countries included");
  ok(/max-age=300/.test(one.headers.get("cache-control")), "one country should be cacheable");
  const all = await worker.fetch(new Request("https://menu.test/api/deals"), env, ctx);
  ok(Object.keys((await all.json()).stores).length === 2 && all.headers.get("cache-control") === "no-store", "admin view wrong");
  ok((await worker.fetch(new Request("https://menu.test/api/deals?country=XX"), env, ctx)).status === 400, "unknown country accepted");
});

await atest("a Saturday menu for next week gets this week's deals, and the log flags a menu that ignored them", async () => {
  const sat = new Date().toISOString().slice(0, 10);           // the server's today
  const mon = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10), sun = new Date(Date.now() + 8 * 864e5).toISOString().slice(0, 10);
  const file = JSON.stringify({ updated: sat, countries: {}, stores: { "BE/Lidl": [{ item: "Kipfilet tot zaterdag", price: 5, was: 8, validTo: sat, source: "https://x" }] } });
  let prompt = "", pending = [], logged = [];
  forgetDeals();
  const env = fakeEnv({ ASSETS: { fetch: async () => new Response(file) } });
  const real = globalThis.fetch, realLog = console.log;
  // the chef answers with a menu that has no promo items at all
  const plan = JSON.stringify({ shopping: [{ store: "Lidl", items: [{ item: "Rice", price: 2, promo: false }] }] });
  globalThis.fetch = async (_u, init) => { prompt = JSON.parse(init.body).messages[0].content;
    return new Response(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: plan } })}\n\n`); };
  console.log = (l) => logged.push(l);
  try {
    const req = new Request("https://menu.test/api/menu", { method: "POST", headers: { "cf-connecting-ip": "9.9.9.9" },
      body: JSON.stringify({ profile: { country: "BE", stores: ["Lidl"] }, days: ["Mon"], start: mon, end: sun, shopFrom: sat }) });
    const res = await worker.fetch(req, env, { waitUntil: (p) => pending.push(p) });
    await res.text(); await Promise.all(pending);
  } finally { globalThis.fetch = real; console.log = realLog; }
  ok(prompt.includes("Kipfilet tot zaterdag") && /must be bought by then/.test(prompt), "this week's deal missing from a Saturday prompt");
  const line = JSON.parse(logged.find((l) => l.includes('"event":"menu"')) || "{}");
  ok(line.offeredTotal === 1 && line.promosUsed === 0 && line.noDeals === true, "log line wrong: " + JSON.stringify(line));
});

// ---------- Claude API failures ----------
const { aiErrorCode } = await import("../src/worker.js");
test("Claude API failures get a code the app can explain", () => {
  ok(aiErrorCode(400, '{"error":{"message":"Your credit balance is too low to access the Anthropic API."}}') === "ai_credits", "credit");
  ok(aiErrorCode(401, '{"error":{"type":"authentication_error"}}') === "ai_key", "key");
  ok(aiErrorCode(529, '{"error":{"type":"overloaded_error"}}') === "busy", "overloaded");
  ok(aiErrorCode(404, '{"error":{"type":"not_found_error","message":"model: x"}}') === "ai_model", "model");
  ok(aiErrorCode(500, "") === "ai_error", "other");
});

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
