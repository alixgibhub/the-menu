import { COUNTRIES, DEFAULT_COUNTRY, MEALS, DIETS, dealKey } from "/countries.js";
import { device, menuText, menuICS, googleDayLinks, openICS, download, splitMeal } from "/export.js";
import { reconcile } from "/reconcile.js";
import { usableDeals, countDeals, minPromos, isDay, savingPct as saving } from "/deal-rules.js";
import { findDish, checkDishes, SHARED, BREAKFASTS, BY_COUNTRY, WIKI, cuisineOf, emojiFor, fitsDiet } from "/dishes.js";
import { loadPhotos, fileUrl } from "/photos.js";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ERRORS = {
  daily_limit: "You've made today's menus. Come back tomorrow for a fresh one.",
  daily_limit_all: "The Menu is very popular today and has reached its daily limit. Try again tomorrow.",
  busy: "The chef is busy right now. Try again in a minute.",
  too_long: "That menu came out too long to print. Try again, or plan fewer meals.",
  not_configured: "Menu writing isn't switched on yet.",
  no_stores: "Pick at least one supermarket in your settings first.",
  ai_error: "The chef couldn't be reached just now: the menu-writing service had a hiccup. Try again in a few minutes.",
  bad_menu: "The chef's menu came back incomplete. Try again.",
  ai_credits: "The Menu's AI account has run out of credit, so no menus can be written right now. Its owner has to top it up.",
  ai_key: "The Menu's AI key isn't accepted right now, so no menus can be written. Its owner has to check it.",
  ai_model: "The AI model The Menu uses isn't available. Its owner has to switch to another one.",
  offline: "No connection. Check your internet and try again.",
};
const FAILED = "Something went wrong writing the menu. Try again.";
// What went wrong, as a short code shown at the end of the message ("ai_error",
// "no_reply", "app:TypeError"…), so a failure can be traced in the Worker logs.
const failCode = (e) => e?.code || (e instanceof SyntaxError ? "no_reply" : e?.name ? `app:${e.name}` : "unknown");
// Worth one automatic retry: the service hiccuped or the reply came back broken.
const TRANSIENT = new Set(["ai_error", "busy", "bad_menu", "no_reply", "server_error", "offline"]);

// ---------- helpers ----------
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const country = () => COUNTRIES[profile.country] || COUNTRIES[DEFAULT_COUNTRY];
const storesFor = (cc) => Object.keys(COUNTRIES[cc].stores);
const fmt = (n) => new Intl.NumberFormat("en-GB", { style: "currency", currency: country().currency }).format(+n || 0);
const money = fmt;                                                // €12.50, £12.50, CHF 12.50, MX$120.00
const num = (n) => fmt(n).replace(/[^0-9.,]/g, "");               // just the number, for receipt columns
const symbol = () => fmt(0).replace(/[0-9.,\s]/g, "") || country().currency;
const sumPrices = (items) => (items || []).reduce((a, i) => a + (+i.price || 0), 0);

// Settings and menu live in this browser only.
const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem("themenu:" + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("themenu:" + k, JSON.stringify(v)); } catch {} },
};
// Card numbers from the old barcode feature: don't keep them on the device.
try { localStorage.removeItem("themenu:cardNumbers"); } catch {}

// ---------- dates ----------
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s) => new Date(s + "T00:00:00");
const dayName = (d) => WEEK[(d.getDay() + 6) % 7];
const shortDate = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const longDay = (d) => d.toLocaleDateString("en-GB", { weekday: "long" });
const dayMonth = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

// A menu covers one fixed week, Monday to Sunday. From Friday on, most of
// this week is gone, so we plan the coming week; Monday to Thursday, this week.
export function weekDays(now = new Date()) {
  const t = new Date(now); t.setHours(0, 0, 0, 0);
  const dow = t.getDay(); // 0 = Sunday
  const mon = new Date(t); mon.setDate(t.getDate() + (dow === 0 ? 1 : dow >= 5 ? 8 - dow : 1 - dow));
  return WEEK.map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d; });
}

// ---------- state ----------
function guessCountry() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    for (const [cc, c] of Object.entries(COUNTRIES)) if (c.timezones.includes(tz)) return cc;
  } catch {}
  return DEFAULT_COUNTRY;
}
const startFor = (cc) => ({ country: cc, stores: storesFor(cc).slice(0, 2), cards: [], budget: COUNTRIES[cc].budget });
const defaults = {
  ...startFor(guessCountry()), otherCards: "", people: 1, meals: MEALS.slice(), weekdays: WEEK.slice(),
  cookTime: "normal", priority: "budget", diet: [], dislikes: "", fridge: "",
};
let profile = { ...defaults, ...(LS.get("profile") || {}) };
profile.stores = profile.stores.filter((s) => s in country().stores);
// {weekLabel, start, dates, made, plan, checked}; menus saved before dates were stored are dropped
let menu = LS.get("menu");
if (!menu?.plan || !Array.isArray(menu.dates)) menu = null;
let deals = null;  // {updated, countries, stores: {"CC/Store": [...]}}
// Dishes the household loves or never wants again, by dish id. Kept apart from
// the settings, so a tap saves at once without saving half-edited settings.
let taste = { fav: [], never: [], ...(LS.get("taste") || {}) };
const saveTaste = () => LS.set("taste", taste);
// Loyalty card numbers never join the profile, so they never leave this browser.

// ---------- tilted receipts ----------
// Cards are slightly tilted, like receipts on a table. A tilt turns around the
// card's middle, so on a very long card (a store's whole deal list) the top and
// bottom drift sideways off the screen. Scale the tilt down as a card grows, so
// its corners never move more than a few pixels.
const tiltRO = "ResizeObserver" in window ? new ResizeObserver((entries) => entries.forEach(({ target: el }) => {
  const h = el.offsetHeight;
  el.style.setProperty("--k", h > 450 ? (450 / h).toFixed(3) : "1");
})) : null;
const tiltAll = () => tiltRO && document.querySelectorAll(".card").forEach((c) => tiltRO.observe(c));
tiltAll();
if (tiltRO) new MutationObserver(tiltAll).observe(document.body, { childList: true, subtree: true });

// ---------- tabs ----------
const VIEWS = ["menu", "list", "recipes", "settings"];
function show(v) {
  if (v === "recipes") openRecipes();
  VIEWS.forEach((n) => {
    $("view-" + n).classList.toggle("hidden", n !== v);
    $("tab-" + n).classList.toggle("on", n === v);
    $("tab-" + n).toggleAttribute("aria-current", n === v);
  });
}
// Bottom bar: switch view and start at the top of it.
VIEWS.forEach((n) => ($("tab-" + n).onclick = () => { show(n); window.scrollTo({ top: 0 }); }));

// "New week" under the tabs: a fresh menu and shopping list, after asking what's left.
$("newWeekBtn").onclick = () => {
  if (!menu) { makeMenu(); return; }
  show("menu"); renderLeftovers(); $("leftOut").scrollIntoView({ behavior: "smooth", block: "start" });
};

// ---------- settings ----------
function chips(el, options, selected, onChange, label = (o) => o) {
  el.innerHTML = "";
  options.forEach((o) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "chip", textContent: label(o) });
    b.classList.toggle("on", selected().includes(o));
    b.onclick = () => onChange(o, b);
    el.appendChild(b);
  });
}
// Settings save as you go: every tick, choice and field is kept at once, so
// leaving settings any way (a tab, Print my menu, closing the app) loses nothing.
const keepSettings = () => LS.set("profile", profile);

// A multi-select chip group bound to profile[key].
function toggles(el, options, key, after) {
  chips(el, options, () => profile[key], (o, b) => {
    profile[key] = b.classList.toggle("on") ? [...profile[key], o] : profile[key].filter((x) => x !== o);
    after?.();
    keepSettings();
  });
}

// Cards for the shops ticked now. A card stays remembered when its shop is
// unticked, so ticking the shop again brings the card back with it.
// Under the shops: how many deals each chosen shop has right now. A shop with
// none gets menus at regular prices, so say so.
function renderStoreDeals() {
  if (!deals) { $("storeDeals").textContent = ""; return; }
  const n = (s) => (deals.stores?.[dealKey(profile.country, s)] || []).length;
  const have = profile.stores.filter(n), none = profile.stores.filter((s) => !n(s));
  $("storeDeals").textContent = [
    have.length ? `Deals now: ${have.map((s) => `${s} ${n(s)}`).join(" · ")}.` : "",
    none.length ? `No deals for ${none.join(", ")} at the moment: menus there use regular prices.` : "",
  ].filter(Boolean).join(" ");
}

function renderCards() {
  const opts = [...new Set(profile.stores.map((s) => country().stores[s]).filter(Boolean))];
  toggles($("cardChips"), opts, "cards");
  if (!opts.length) $("cardChips").innerHTML = '<span class="note">Pick a supermarket first.</span>';
}

function renderSettings() {
  chips($("countryChips"), Object.keys(COUNTRIES), () => [profile.country], (cc) => {
    if (cc === profile.country) return;
    readSettings();
    Object.assign(profile, startFor(cc));   // new country: its own shops, cards and budget
    keepSettings();
    renderSettings(); deals = null; renderDeals(); loadDeals();
  }, (cc) => COUNTRIES[cc].name);
  const choices = $$("#priorityChoices .choice");
  const markPriority = () => choices.forEach((c) => c.classList.toggle("on", c.dataset.priority === profile.priority));
  choices.forEach((b) => (b.onclick = () => { profile.priority = b.dataset.priority; markPriority(); keepSettings(); }));
  markPriority();
  toggles($("storeChips"), storesFor(profile.country), "stores", () => { renderCards(); renderStoreDeals(); });
  renderCards(); renderStoreDeals();
  toggles($("mealChips"), MEALS, "meals");
  toggles($("dayChips"), WEEK, "weekdays", () => (profile.weekdays = WEEK.filter((d) => profile.weekdays.includes(d))));
  toggles($("dietChips"), DIETS, "diet");
  renderTaste();
  $("budgetLabel").textContent = `Weekly budget (${symbol()})`;
  for (const k of ["otherCards", "people", "budget", "cookTime", "dislikes", "fridge"]) {
    $(k).value = profile[k];
    $(k).onchange = () => { readSettings(); keepSettings(); };
  }
}
function readSettings() {
  for (const k of ["otherCards", "cookTime", "dislikes", "fridge"]) profile[k] = $(k).value.trim();
  profile.people = Math.max(1, Math.min(8, parseInt($("people").value) || 1));
  profile.budget = Math.max(1, parseFloat($("budget").value) || country().budget);
}

$("saveBtn").onclick = () => {
  readSettings();
  if (!profile.stores.length) { $("saveMsg").textContent = "Pick at least one supermarket."; return; }
  if (!profile.weekdays.length) { $("saveMsg").textContent = "Pick at least one day."; return; }
  LS.set("profile", profile);
  $("saveMsg").textContent = "Saved ✓";
  renderEmptyText();
  setTimeout(() => { $("saveMsg").textContent = ""; show("menu"); }, 900);
};

// 💙 Favourite / 👎 Never again: a dish is one or the other (or neither), saved at
// once, and shown the same way on the menu, in Recipes and in settings.
function flip(id, on, off) {
  const was = taste[on].includes(id);
  taste[on] = was ? taste[on].filter((x) => x !== id) : [...taste[on], id];
  taste[off] = taste[off].filter((x) => x !== id);
  saveTaste(); renderTaste();
  if (menu) renderMenu();
  if (recipesOpen) renderRecipes();
}

// "Your dishes" in settings: tap one to take it off the list.
function renderTaste() {
  const list = (ids, cls) => ids.filter(findDish).map((id) =>
    `<button type="button" class="dish-chip${cls}" data-forget="${esc(id)}" aria-label="Remove ${esc(findDish(id).name)}">${esc(findDish(id).name)} ✕</button>`).join("");
  const fav = list(taste.fav, ""), never = list(taste.never, " nope");
  $("tasteOut").innerHTML = fav || never
    ? `${fav ? `<p class="hint">Favourites, worked in when the deals fit. Tap one to remove it.</p><div class="chips">${fav}</div>` : ""}
       ${never ? `<p class="hint"${fav ? ' style="margin-top:12px"' : ""}>Never again. Tap one to bring it back.</p><div class="chips">${never}</div>` : ""}`
    : '<p class="hint">Tap 💙 or 👎 under a meal on your menu, or 💙 in Recipes, and it shows up here.</p>';
  $$("#tasteOut [data-forget]").forEach((b) => (b.onclick = () => {
    const id = b.dataset.forget;
    taste.fav = taste.fav.filter((x) => x !== id); taste.never = taste.never.filter((x) => x !== id);
    saveTaste(); renderTaste(); if (menu) renderMenu(); if (recipesOpen) renderRecipes();
  }));
}

// ---------- recipes ----------
// Every dish, your country's first, then the everyday ones, then the rest of
// the world. Filters: cuisine, time, favourites, diet, and a search.
const KIND = { vegan: "Vegan", veg: "Vegetarian", fish: "Fish", meat: "Meat" };
const TIMES = [[0, "Any time"], [20, "20 min or less"], [40, "40 min or less"], [60, "1 hour or less"]];
const ALL_DISHES = [...new Map([...SHARED, ...BREAKFASTS, ...Object.values(BY_COUNTRY).flat()].map((d) => [d.id, d])).values()];
let recipesOpen = false, photos = {};
const rf = { cuisine: "", time: 0, fav: false, diet: null, q: "" }; // diet: null = follow settings

function openRecipes() {
  if (!recipesOpen) {
    recipesOpen = true;
    $("rSearch").oninput = () => { rf.q = $("rSearch").value.trim().toLowerCase(); renderRecipes(); };
    $("rCuisine").onchange = () => { rf.cuisine = $("rCuisine").value; renderRecipes(); };
    $("rTime").onchange = () => { rf.time = +$("rTime").value; renderRecipes(); };
    loadPhotos(WIKI).then((p) => { photos = p || {}; renderRecipes(); }).catch(() => {});
  }
  renderRecipes();
}

function recipeOrder(d) {
  const own = (BY_COUNTRY[profile.country] || []).includes(d);
  return own ? 0 : d.id.startsWith("x-") || d.id.startsWith("b-") ? 1 : 2;
}

function renderRecipes() {
  const diet = rf.diet ?? profile.diet.some((x) => ["Vegan", "Vegetarian", "Pescatarian", "No pork"].includes(x));
  const sorted = ALL_DISHES.slice().sort((a, b) => recipeOrder(a) - recipeOrder(b) || cuisineOf(a).localeCompare(cuisineOf(b)) || a.name.localeCompare(b.name));

  // cuisines: yours first, then everyday and breakfast, then A–Z
  const cuisines = [...new Set(sorted.map(cuisineOf))];
  $("rCuisine").innerHTML = `<option value="">All cuisines</option>` +
    cuisines.map((c) => `<option value="${esc(c)}"${c === rf.cuisine ? " selected" : ""}>${esc(c)}</option>`).join("");

  $("rTime").innerHTML = TIMES.map(([m, label]) => `<option value="${m}"${rf.time === m ? " selected" : ""}>${label}</option>`).join("");
  $("rShow").innerHTML = `<button type="button" class="chip${rf.fav ? " on" : ""}" data-show="fav">💙 Favourites</button>` +
    (profile.diet.length ? `<button type="button" class="chip${diet ? " on" : ""}" data-show="diet">Fits my diet</button>` : "");
  $$("#rShow [data-show]").forEach((b) => (b.onclick = () => {
    if (b.dataset.show === "fav") rf.fav = !rf.fav; else rf.diet = !diet;
    renderRecipes();
  }));

  const shown = sorted.filter((d) =>
    (!rf.cuisine || cuisineOf(d) === rf.cuisine) && (!rf.time || d.min <= rf.time) &&
    (!rf.fav || taste.fav.includes(d.id)) && (!diet || fitsDiet(d, profile.diet)) &&
    (!rf.q || `${d.name} ${d.main} ${d.style}`.toLowerCase().includes(rf.q)));
  $("rCount").textContent = shown.length === 1 ? "1 recipe" : `${shown.length} recipes`;

  $("recipesOut").innerHTML = shown.length ? shown.map((d) => {
    const fav = taste.fav.includes(d.id), nope = taste.never.includes(d.id), ph = photos[d.id];
    return `<article class="recipe${nope ? " nope" : ""}" data-id="${esc(d.id)}">
      <div class="r-pic k-${d.kind}">
        ${ph ? `<img src="${esc(ph.src)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="r-emoji" aria-hidden="true">${emojiFor(d)}</span>
        <button type="button" class="r-heart${fav ? " on" : ""}" data-heart="${esc(d.id)}" aria-pressed="${fav}" aria-label="${fav ? "Remove from favourites" : "Add to favourites"}">💙</button>
      </div>
      <div class="r-body">
        <b class="r-name">${esc(d.name)}</b>
        <span class="r-meta">${esc(cuisineOf(d))} · ${d.min} min · ${KIND[d.kind]}</span>
        <span class="r-main">${esc(d.main)}</span>
        ${nope ? `<span class="r-nope">Never again</span>` : ""}
        ${ph ? `<a class="r-credit" href="${esc(fileUrl(ph.file))}" target="_blank" rel="noopener">Photo: ${esc(ph.artist || "Wikipedia")}${ph.licence ? `, ${esc(ph.licence)}` : ""}</a>` : ""}
      </div>
    </article>`;
  }).join("") : `<div class="card empty"><p class="intro">No recipes match. Try fewer filters.</p></div>`;
  $$("#recipesOut [data-heart]").forEach((b) => (b.onclick = () => flip(b.dataset.heart, "fav", "never")));
}

// ---------- deals ----------
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "link"; } };

function renderDeals() {
  // The server already dropped expired deals; keep this country's stores.
  const prefix = profile.country + "/";
  const stores = Object.entries(deals?.stores || {}).filter(([k]) => k.startsWith(prefix));
  const info = deals?.countries?.[profile.country];
  if (!stores.length) {
    $("dealsIntro").textContent = info
      ? `No promotions found for ${country().name} this week yet. Menus use typical local prices, marked ≈.`
      : `The Menu is looking up this week's promotions for ${country().name}. Check back soon. Meanwhile menus use typical local prices, marked ≈.`;
    $("dealsOut").innerHTML = "";
    return;
  }
  const checked = info?.at ? dayMonth(new Date(info.at)) : deals.updated;
  $("dealsIntro").textContent = `This week's best promotions from the supermarkets' leaflets${checked ? `, checked ${checked}` : ""}. New deals arrive every Sunday, and your menu is built around them.`;
  const today = iso(new Date());
  $("dealsOut").innerHTML = stores.map(([key, list]) => {
    list = list.slice().sort((a, b) => saving(b) - saving(a));
    // one link per website
    const sources = [...new Map(list.filter((x) => x.source).map((x) => [host(x.source), x.source])).values()].slice(0, 3);
    return `
      <p class="store-name">*** ${esc(key.slice(prefix.length))} ***</p>
      <table class="deals"><tr><th>Product</th><th>Price</th><th>Until</th></tr>
      ${list.map((x) => `<tr>
        <td>${esc(x.item)}${x.validFrom > today ? `<span class="stamp">from ${esc(dayName(fromIso(x.validFrom)))} ${esc(x.validFrom.slice(8) + "/" + x.validFrom.slice(5, 7))}</span>` : ""}${x.card ? `<span class="stamp">${esc(x.card)}</span>` : ""}${saving(x) ? `<span class="stamp bio">−${saving(x)}%</span>` : ""}</td>
        <td>${money(x.price)}${x.was ? `<br><s class="was">${money(x.was)}</s>` : ""}</td>
        <td>${x.validTo ? esc(x.validTo.slice(8) + "/" + x.validTo.slice(5, 7)) : "—"}</td></tr>`).join("")}
      </table>
      ${sources.length ? `<p class="sources">Source: ${sources.map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener nofollow">${esc(host(u))}</a>`).join(", ")}</p>` : ""}`;
  }).join("");
}
async function loadDeals() {
  const cc = profile.country;
  try { deals = await (await fetch(`/api/deals?country=${cc}`)).json(); } catch { deals = null; }
  if (cc !== profile.country) return; // the country changed while loading
  renderDeals(); renderStoreDeals();
}

// ---------- make a menu ----------
function renderEmptyText(msg) {
  $("emptyText").textContent = msg || (profile.stores.length
    ? `${country().name} · ${profile.priority === "quality" ? "quality first" : "budget first"} · shopping at ${profile.stores.join(", ")}. Budget ${money(profile.budget)} for ${profile.people} ${profile.people > 1 ? "people" : "person"}.`
    : "Set your supermarkets and preferences first, then make your week.");
}

const planTotal = (plan) => (plan.shopping || []).reduce((a, s) => a + sumPrices(s.items), 0);
const promoCount = (plan) => (plan.shopping || []).reduce((a, s) => a + (s.items || []).filter((i) => i.promo).length, 0);

// One request to the chef: streams the reply, then checks and tidies the plan.
async function fetchPlan(body, listOnly, trimming = false) {
  const res = await fetch("/api/menu", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
    .catch(() => { throw { code: "offline" }; });
  if (!res.ok) throw { code: (await res.json().catch(() => ({}))).error };
  const ticket = res.headers.get("x-menu-ticket"); // lets the fix-ups below not count as new menus
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    text += value;
    if (!trimming) $("progressText").textContent = `${listOnly ? "Redoing your shopping list" : "Printing your menu"}… ${Math.min(99, Math.round(text.length / 45))}%`;
  }
  const broke = text.match(/<<STREAM_ERROR:([a-z_]+)>>/);
  if (broke) throw { code: broke[1] === "max_tokens" ? "too_long" : "busy" };
  const plan = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  // a usable menu has days and something to buy; anything else is a failed print
  const shopping = Array.isArray(plan.shopping) ? plan.shopping.filter((s) => Array.isArray(s.items) && s.items.length) : [];
  if ((!listOnly && (!Array.isArray(plan.days) || !plan.days.length)) || !shopping.length) throw { code: "bad_menu" };
  // most expensive first within each store (done here, so ticks keep matching their items)
  shopping.forEach((s) => s.items.sort((a, b) => (+b.price || 0) - (+a.price || 0)));
  plan.shopping = shopping;
  if (ticket) Object.defineProperty(plan, "ticket", { value: ticket, enumerable: false });
  reconcile(plan, deals, profile.country); // promo marks and end dates from the real deals
  checkDishes(plan);                       // dish ids the list doesn't know are dropped
  return plan;
}

let busy = false;
// edits: optional text saying what to change in the current menu
// listStores: redo only the shopping list for the same meals, using these shops
// (e.g. one is closed today). Settings stay as they are.
// shopMode "deals": a new menu for the same days, built on these shops' best deals.
async function makeMenu(edits = "", listStores = null, shopMode = "list") {
  if (busy) return;
  if (!profile.stores.length) { show("settings"); return; }
  const otherShops = !!(listStores && menu);
  const listOnly = otherShops && shopMode !== "deals";
  if (listOnly) edits = `Keep every meal, the mood, the highlights and the leftovers exactly as they are. Only redo the shopping list (and storeNote) for these same meals, using only these supermarkets: ${listStores.join(", ")}.`;
  busy = true;
  const week = otherShops ? menu.dates.map(fromIso) : weekDays();
  const days = otherShops ? week : week.filter((d) => profile.weekdays.includes(dayName(d)));
  const body = {
    profile: { ...profile, ...(otherShops ? { stores: listStores } : {}), fav: taste.fav, never: taste.never },
    days: days.map((d) => `${dayName(d)} ${d.getDate()}`), start: iso(days[0]), end: iso(days[days.length - 1]),
    shopFrom: iso(new Date()), // deals they can buy from today count, even if they end before the week starts
  };
  if (edits && menu) Object.assign(body, { edits, previous: menu.plan });
  const leftovers = edits ? "" : pickedLeftovers();
  if (leftovers) body.leftovers = leftovers;

  show("menu");
  $("menuEmpty").classList.add("hidden"); $("menuOut").classList.add("hidden"); $("leftOut").classList.add("hidden"); $("progress").classList.remove("hidden");
  $("progressText").textContent = listOnly ? "Redoing your shopping list…" : otherShops ? "Reprinting around their deals…" : edits ? "Reprinting with your changes…" : "Printing your week…";
  $$(".makeBtn").forEach((b) => (b.disabled = true));
  try {
    let plan;
    try { plan = await fetchPlan(body, listOnly); }
    catch (e) {
      // One quiet retry for a hiccup or a broken reply, before telling them.
      if (!TRANSIENT.has(failCode(e))) throw e;
      console.warn("menu failed, retrying:", failCode(e), e);
      $("progressText").textContent = "The chef dropped a pan. Trying once more…";
      await new Promise((r) => setTimeout(r, failCode(e) === "busy" ? 4000 : 1500));
      plan = await fetchPlan(body, listOnly);
    }
    // Budget first: the budget is a hard stop, and the week is built on the deals.
    // A menu over budget, or one that leaves the deals unused, goes back to the
    // chef (twice at most), and the best version is kept.
    if (profile.priority === "budget") {
      const usable = countDeals(usableDeals(deals, body.profile, body.shopFrom, body.end));
      const check = (p) => ({
        total: planTotal(p), promos: promoCount(p),
        over: planTotal(p) > profile.budget + 0.005,
        few: !listOnly && promoCount(p) < minPromos(usable),
      });
      // within budget first, then enough deals, then cheaper
      const better = (a, b) => a.over !== b.over ? !a.over : a.few !== b.few ? !a.few : a.few ? a.promos > b.promos : a.total < b.total;
      const ticket = plan.ticket;
      for (let tries = 0; tries < 2; tries++) {
        const now = check(plan);
        if (!now.over && !now.few) break;
        $("progressText").textContent = now.over
          ? `That came to ${money(now.total)}. Trimming it to your ${money(profile.budget)} budget…`
          : "Putting more of this week's deals in your menu…";
        const fix = [
          listOnly ? edits : "",
          now.few ? `PROMOTIONS FIRST: this menu uses ${now.promos} of the ${usable} promotions they can use. Rebuild it around the promotions: pick at least ${minPromos(usable)} of them, biggest savings first, and choose dishes from the list that use them.` : "",
          now.over ? `HARD BUDGET: this shopping list adds up to ${money(now.total)}, over their hard limit of ${money(profile.budget)}. Rework it so the shopping total is at most ${money(profile.budget)}: cheaper meals and ingredients, more of the promotions, own brands, smaller packs, simpler dishes, ingredients reused across meals. Add up the prices before answering.` : "",
          listOnly ? "" : "Keep the same days and meals they asked for.",
        ].filter(Boolean).join(" ");
        try {
          const again = await fetchPlan({ ...body, edits: fix, previous: plan, ...(ticket ? { ticket } : {}) }, listOnly, true);
          if (better(check(again), check(plan))) plan = again;
        } catch { break; }
      }
      plan.overBudget = check(plan).over;
    }
    if (listOnly) {
      // Same meals, new list: keep everything else from the menu, start the ticks afresh.
      menu = { ...menu, plan: { ...menu.plan, shopping: plan.shopping, storeNote: plan.storeNote || "", overBudget: !!plan.overBudget }, checked: {} };
      LS.set("menu", menu);
      renderMenu(); show("list");
      return;
    }
    if (otherShops) {
      // New menu around these shops' deals, for the same week and days.
      menu = { ...menu, made: iso(new Date()), plan, checked: {} };
      delete menu.fromLastWeek;
      LS.set("menu", menu);
      renderMenu(); show("menu"); window.scrollTo({ top: 0 });
      return;
    }
    menu = {
      weekLabel: `${dayMonth(week[0])} – ${dayMonth(week[6])}`, start: iso(week[0]),
      dates: days.map(iso), made: iso(new Date()), plan, checked: {},
      ...(leftovers ? { fromLastWeek: true } : {}),
    };
    LS.set("menu", menu);
    renderMenu();
  } catch (e) {
    console.error("menu failed:", failCode(e), e);
    const msg = `${ERRORS[e?.code] || FAILED} (${failCode(e)})`;
    if (menu) { renderMenu(); alert(msg); }
    else { $("progress").classList.add("hidden"); $("menuEmpty").classList.remove("hidden"); renderEmptyText(msg); }
  } finally {
    busy = false;
    $$(".makeBtn").forEach((b) => (b.disabled = false));
  }
}
$("makeBtn1").onclick = $("makeBtn2").onclick = () => makeMenu();

// ---------- anything left from last week ----------
// A new week is due when the menu on file is for an earlier week than the one we'd plan now.
const newWeek = () => !!menu && iso(weekDays()[0]) !== menu.start;

function renderLeftovers() {
  const guess = (Array.isArray(menu?.plan?.leftovers) ? menu.plan.leftovers : []).filter((x) => typeof x === "string" && x.trim()).slice(0, 8);
  $("leftOut").innerHTML = `
    <h2>${newWeek() ? "Anything left from last week?" : "Anything left to use up?"}</h2>
    <p class="intro">${guess.length
      ? "Your last menu probably left these. Tap what's still in your kitchen, and this week's meals will use it up first."
      : "Add what's still in your kitchen, and this week's meals will use it up first."}</p>
    <hr>
    ${guess.length ? `<div class="chips" id="leftChips">${guess.map((g) => `<button class="chip" type="button">${esc(g)}</button>`).join("")}</div>` : ""}
    <label class="field"><span>${guess.length ? "Anything else?" : "What's left?"}</span>
      <input type="text" id="leftOther" maxlength="200" placeholder="e.g. half a cabbage, 2 carrots">
    </label>
    <hr>
    <div class="actions center"><button class="btn makeBtn" type="button" id="leftPrint">Print my menu</button></div>
    <p class="note c">Nothing left? Just print: unticked items are ignored.</p>`;
  $$("#leftChips .chip").forEach((c) => (c.onclick = () => c.classList.toggle("on")));
  $("leftPrint").onclick = () => makeMenu();
  $("leftOut").classList.remove("hidden");
}

function pickedLeftovers() {
  if ($("leftOut").classList.contains("hidden")) return "";
  const picked = [...$$("#leftChips .chip.on")].map((c) => c.textContent.trim());
  const other = ($("leftOther")?.value || "").trim();
  return [...picked, other].filter(Boolean).join(", ").slice(0, 400);
}

// ---------- week banners ----------
// The menu is fixed until the next deals arrive on Sunday.
function weekNotes(p) {
  const today = iso(new Date());
  if (menu.dates[menu.dates.length - 1] < today) {
    const msg = "This menu was for a past week. Print a new one for this week's deals.";
    return { picks: msg, shop: msg, stale: true };
  }
  const sunday = fromIso(menu.start); sunday.setDate(sunday.getDate() + 6);
  const next = shortDate(sunday);
  // the earliest end date among the promo items on the list
  const promos = (p.shopping || []).flatMap((s) => s.items || []).filter((i) => i.promo);
  // the earliest end date among the promo items on the list, and any that start later
  const early = promos.map((i) => i.until).filter(isDay).sort()[0];
  const later = promos.some((i) => isDay(i.from) && i.from > menu.dates[0]);
  const ends = early && early < iso(sunday) ? `Shop by ${shortDate(fromIso(early))}: some promo prices end then.` : "";
  const starts = later ? `Items marked "from" are only on promo from that day.` : "";
  return {
    picks: `This menu is set for the week. New deals arrive ${next}.`,
    shop: ends || starts
      ? `${[ends, starts].filter(Boolean).join(" ")} New deals arrive ${next}.`
      : `Promo prices are valid all week. New deals arrive ${next}.`,
    stale: false,
  };
}

// ---------- render the menu ----------
function changeBox(id, placeholder, rows, small) {
  const s = small ? " small" : "";
  return `<button class="btn ghost${s}" type="button" data-open="${id}">${small ? "Change this day" : "Change something"}</button>
    <div class="hidden${small ? " day-box" : ""}" data-box="${id}">
      ${small ? "" : `<label class="field"><span>What would you like changed?</span>`}
      <textarea maxlength="${small ? 200 : 300}" rows="${rows}" placeholder="${placeholder}"></textarea>
      ${small ? "" : "</label>"}
      <div class="actions center">
        <button class="btn makeBtn${s}" type="button" data-apply="${id}">${small ? "Reprint" : "Reprint with changes"}</button>
        <button class="btn ghost${s}" type="button" data-cancel="${id}">Cancel</button>
      </div>
    </div>`;
}

// One meal on a day receipt: what it is, its style, and 💙 / 👎 for real dishes.
function mealLine(d, label, key) {
  const m = splitMeal(d[key]);
  const dish = findDish(d[key + "Dish"]);
  const fav = dish && taste.fav.includes(dish.id), nope = dish && taste.never.includes(dish.id);
  return `<div class="meal${nope ? " nope" : ""}" data-meal="${key}">
    <span class="when">${label}${dish ? ` · ${esc(dish.style)}` : ""}</span>
    <b class="what">${esc(m.name)}</b>
    ${m.items.length ? `<ul class="ingredients">${m.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${dish && d[key] !== "—" ? `<span class="taste">
      <button type="button" class="${fav ? "on" : ""}" data-fav="${esc(dish.id)}" aria-pressed="${!!fav}" aria-label="Favourite" title="Favourite">💙</button>
      <button type="button" class="${nope ? "on" : ""}" data-never="${esc(dish.id)}" aria-pressed="${!!nope}" aria-label="Never again" title="Never again">👎</button>
    </span>` : ""}
  </div>`;
}

function renderMenu() {
  $("progress").classList.add("hidden");
  const has = !!menu;
  $("menuEmpty").classList.toggle("hidden", has); $("menuOut").classList.toggle("hidden", !has);
  $("listEmpty").classList.toggle("hidden", has); $("listOut").classList.toggle("hidden", !has);
  $("newWeekBar").classList.toggle("hidden", !has);
  if (!has) { $("leftOut").classList.add("hidden"); return; }
  if (weekNotes(menu.plan).stale) renderLeftovers(); else $("leftOut").classList.add("hidden");
  const p = menu.plan, ck = menu.checked || {};
  const shopping = Array.isArray(p.shopping) ? p.shopping : [];
  const total = shopping.reduce((a, s) => a + sumPrices(s.items), 0);
  const count = shopping.reduce((a, s) => a + (s.items || []).length, 0);
  const under = profile.budget - total;
  // Only shown when the list leaves out some of their supermarkets.
  const usedStores = new Set(shopping.map((s) => String(s.store).toLowerCase()));
  const storeNote = typeof p.storeNote === "string" && p.storeNote.trim() && profile.stores.some((st) => !usedStores.has(st.toLowerCase()))
    ? p.storeNote.trim().slice(0, 240) : "";
  const usedUp = (Array.isArray(p.usedUp) ? p.usedUp : []).filter((x) => typeof x === "string" && x.trim()).slice(0, 8);
  const saved = shopping.reduce((a, s) => a + (s.items || []).reduce((b, i) => b + (i.promo && i.saved > 0 ? i.saved : 0), 0), 0);
  const meals = [["Breakfast", "breakfast"], ["Lunch", "lunch"], ["Dinner", "dinner"]].filter(([m]) => profile.meals.includes(m));
  const dates = menu.dates.map(fromIso);
  // A quick look at the week: every dish once, dinners first, no days or details.
  // Leftover or batch-cooked repeats ("Leftover lentil soup") count as the same dish.
  const dishKey = (t) => t.toLowerCase().replace(/\b(leftovers?|left-over|reheated|batch[- ]cooked|again)\b/g, "").replace(/[^a-z0-9à-ÿ]+/g, " ").trim();
  const dishes = [];
  ["dinner", "lunch", "breakfast"].filter((k) => meals.some(([, key]) => key === k)).forEach((key) => {
    (p.days || []).forEach((d) => {
      const what = splitMeal(d?.[key]).name;
      if (!what || what === "—") return;
      const k = dishKey(what);
      if (k && !dishes.some((x) => dishKey(x.what) === k)) dishes.push({ key, what });
    });
  });
  const notes = weekNotes(p);
  const banner = (t) => `<p class="week-banner${notes.stale ? " stale" : ""}">${esc(t)}</p>`;

  $("menuOut").innerHTML = `
    <p class="week-head">Chef's picks</p>
    <p class="week-hint">Swipe for the chef's tips →</p>
    <div class="week picks">
      <div class="card">
        <p class="store-line">Week of ${esc(menu.weekLabel)}</p>
        <h2>The chef suggests</h2>
        <p class="intro keywords">${esc([].concat(p.mood || []).slice(0, 3).join(" · "))}</p>
        <hr>
        ${dishes.map((d) => `<div class="meal${d.key === "dinner" ? " din" : ""}"><span class="what">${esc(d.what)}</span></div>`).join("")}
        ${banner(notes.picks)}
      </div>
      <div class="card">
        <p class="store-line">Key ingredients</p>
        <h2>Chef's tips</h2>
        <hr>
        ${(p.highlights || []).map((h) => `
          <div class="pick"><b>${h.emoji ? esc(h.emoji) + " " : ""}${esc(h.name)} <span class="days">(${esc(h.days)})</span></b>
            ${h.tip ? `<div class="tip">${esc(h.tip)}</div>` : ""}</div>`).join("")}
      </div>
    </div>
    <div class="change change-all">${changeBox("all", "e.g. no salmon, swap the lentils for chickpeas, something quicker on Wednesday", 3, false)}</div>

    <p class="week-head">Your week</p>
    <p class="week-hint">Swipe through the days →</p>
    <div class="week">
      ${(p.days || []).map((d, i) => `
        <div class="card">
          <h2>${esc(dates[i] ? longDay(dates[i]) : d.day)}</h2>
          <p class="date">${dates[i] ? dayMonth(dates[i]) : ""}</p>
          <hr>
          ${meals.map(([label, key]) => mealLine(d, label, key)).join("")}
          ${p.snack && p.snack !== "—" ? `<div class="meal"><span class="when">Snack</span><span class="what">${esc(p.snack)}</span></div>` : ""}
          <div class="day-change">${changeBox(i, "e.g. lighter lunch, no fish", 3, true)}</div>
        </div>`).join("")}
    </div>

    <div class="card export">
      <h2>Take it with you</h2>
      <p class="intro">Send this week to your phone or computer.</p>
      <hr>
      <div class="actions center">
        <button class="btn ghost" type="button" id="exportNotes">Notes</button>
        <button class="btn ghost" type="button" id="exportCalendar">Calendar</button>
        <button class="btn ghost" type="button" id="exportNotion">Notion</button>
      </div>
      <p class="note c" id="exportMsg"></p>
      <div id="exportLinks"></div>
    </div>`;
  $("listOut").innerHTML = `
    <div class="card shop">
      <p class="store-line">Shopping list · ${esc(menu.weekLabel)}</p>
      <h2>Groceries</h2>
      ${banner(notes.shop)}
      ${p.overBudget && profile.priority === "budget" && total > profile.budget ? `<p class="over-note">Over your ${money(profile.budget)} budget: the chef couldn't fit this week's meals under it, even after trimming. Try fewer meals or days, another shop, or a higher budget.</p>` : ""}
      ${storeNote ? `<p class="chef-note"><b>From the chef:</b> ${esc(storeNote)}</p>` : ""}
      <div class="shop-change">
        <button class="btn ghost small" type="button" id="shopChangeBtn" aria-expanded="false">↻ Change shops</button>
        <div id="shopChangeBox" class="hidden">
          <p class="note c">Shop closed or out of the way today? Pick where you'll shop, then choose:</p>
          <div class="chips" id="shopChips">${Object.keys(country().stores).map((st) => `<button class="chip${profile.stores.includes(st) ? " on" : ""}" type="button">${esc(st)}</button>`).join("")}</div>
          <div class="shop-modes">
            <button class="btn small makeBtn" type="button" id="shopDealsBtn">Switch to their best deals</button>
            <p class="note c">This will change your menu.</p>
            <button class="btn ghost small makeBtn" type="button" id="shopSameBtn">Keep the same ingredients</button>
            <p class="note c">Same meals, bought at the shops you picked.</p>
          </div>
        </div>
      </div>
      ${shopping.map((s, si) => `
        <p class="store-name">*** ${esc(s.store)} ***</p>
        ${(s.items || []).map((i, ii) => { const k = si + "-" + ii; return `
          <label class="item${ck[k] ? " done" : ""}"><input type="checkbox" data-k="${k}"${ck[k] ? " checked" : ""}>
          <span class="t">${esc(i.item)} <span class="q">${esc(i.qty)}</span>${i.promo ? '<span class="stamp">Promo</span>' : ""}${i.promo && i.from > menu.dates[0] ? `<span class="stamp">from ${esc(shortDate(fromIso(i.from)))}</span>` : ""}${i.organic ? '<span class="stamp bio">Organic</span>' : ""}</span>
          <span class="p">${i.promo ? "" : "≈"}${num(i.price)}</span></label>`; }).join("")}
        <div class="sub-row"><span>Subtotal ${esc(s.store)}</span><span>${money(sumPrices(s.items))}</span></div>`).join("")}
      <hr>
      <div class="line"><span>Items</span><span class="amt">${count}</span></div>
      <div class="line"><span>Budget</span><span class="amt">${money(profile.budget)}</span></div>
      <div class="total-row"><span>Total</span><span>≈ ${money(total)}</span></div>
      <div class="line${under >= 0 ? " good" : ""}"><span>${under >= 0 ? "Under budget" : "Over budget"}</span><span class="amt">${under >= 0 ? "" : "−"}${money(Math.abs(under))}</span></div>
      ${saved > 0 ? `<div class="line good"><span>Saved with promos</span><span class="amt">${money(saved)}</span></div>` : ""}
      ${usedUp.length ? `<div class="line good"><span>Used up from ${menu.fromLastWeek ? "last week" : "your kitchen"}</span><span class="amt">${esc(usedUp.join(", "))}</span></div>` : ""}
      <hr>
      <div class="actions center" style="margin-top:16px">
        <button class="btn ghost" id="copyBtn">Copy list</button>
        <button class="btn ghost" id="printBtn">Print</button>
        <button class="btn makeBtn" id="remakeBtn">New menu</button>
      </div>
      <p class="note c" id="copyMsg"></p>
    </div>`;
  bindMenu(p, shopping, dates);
}

function bindMenu(p, shopping, dates) {
  const out = $("menuOut");
  const q = (sel) => out.querySelector(sel);

  $("listOut").querySelectorAll("input[type=checkbox]").forEach((cb) => (cb.onchange = () => {
    menu.checked = { ...menu.checked, [cb.dataset.k]: cb.checked };
    cb.closest(".item").classList.toggle("done", cb.checked);
    LS.set("menu", menu);
  }));

  // 💙 Favourite / 👎 Never again
  out.querySelectorAll("[data-fav]").forEach((b) => (b.onclick = () => flip(b.dataset.fav, "fav", "never")));
  out.querySelectorAll("[data-never]").forEach((b) => (b.onclick = () => flip(b.dataset.never, "never", "fav")));

  // "Change this day" on each day, "Change something" for the whole week
  const toggle = (id, open) => {
    q(`[data-box="${id}"]`).classList.toggle("hidden", !open);
    q(`[data-open="${id}"]`).classList.toggle("hidden", open);
    if (open) q(`[data-box="${id}"] textarea`).focus();
  };
  out.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => toggle(b.dataset.open, true)));
  out.querySelectorAll("[data-cancel]").forEach((b) => (b.onclick = () => toggle(b.dataset.cancel, false)));
  out.querySelectorAll("[data-apply]").forEach((b) => (b.onclick = () => {
    const id = b.dataset.apply, ta = q(`[data-box="${id}"] textarea`), t = ta.value.trim();
    if (!t) { ta.focus(); return; }
    if (id === "all") return makeMenu(t);
    const d = dates[+id];
    makeMenu(`Only change ${d ? `${longDay(d)} ${dayMonth(d)}` : p.days[+id]?.day}: ${t}. Keep the other days the same.`);
  }));

  // A new week: ask about leftovers first. Same week: just reprint.
  $("shopChangeBtn").onclick = () => {
    const box = $("shopChangeBox"), open = box.classList.toggle("hidden") === false;
    $("shopChangeBtn").setAttribute("aria-expanded", String(open));
  };
  $$("#shopChips .chip").forEach((c) => (c.onclick = () => c.classList.toggle("on")));
  const pickedShops = () => {
    const picked = [...$$("#shopChips .chip.on")].map((c) => c.textContent.trim());
    if (!picked.length) alert("Pick at least one shop.");
    return picked.length ? picked : null;
  };
  $("shopDealsBtn").onclick = () => { const p = pickedShops(); if (p) makeMenu("", p, "deals"); };
  $("shopSameBtn").onclick = () => { const p = pickedShops(); if (p) makeMenu("", p, "list"); };
  $("remakeBtn").onclick = () => {
    if (newWeek() && $("leftOut").classList.contains("hidden")) {
      show("menu"); renderLeftovers(); $("leftOut").scrollIntoView({ behavior: "smooth", block: "start" });
    } else makeMenu();
  };
  $("printBtn").onclick = () => window.print();
  $("copyBtn").onclick = async () => {
    const txt = shopping.map((s) => `${s.store}\n` + (s.items || []).map((i) => `- ${i.item} — ${i.qty} · ${money(i.price)}`).join("\n")).join("\n\n");
    try { await navigator.clipboard.writeText(txt); $("copyMsg").textContent = "Copied to clipboard"; }
    catch { $("copyMsg").textContent = "Couldn't copy here."; }
  };

  // exports, in whatever form this device handles best
  const dev = device();
  const say = (t) => ($("exportMsg").textContent = t);
  const links = (html) => ($("exportLinks").innerHTML = html);
  const gcalLinks = () => `<div class="links">${googleDayLinks(menu, profile).map((l) => `<a class="btn ghost small" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("")}</div>`;
  const calendarFile = async () => (await openICS(menuICS(menu, profile))) || (say("Couldn't make the calendar file. Try again in a moment."), false);

  $("exportNotes").onclick = async () => {
    const text = menuText(menu, profile, money);
    links("");
    if (dev.canShare) {
      // Share sheet: Apple Notes on iPhone, iPad and Mac; Google Keep or Samsung Notes on Android.
      try { await navigator.share({ title: `The Menu · ${menu.weekLabel}`, text }); say("Sent ✓"); return; }
      catch (e) { if (e?.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(text); say("Copied. Paste it into a new note."); }
    catch { download("the-menu.txt", text, "text/plain"); say("Downloaded as a text file."); }
  };

  $("exportCalendar").onclick = async () => {
    const icsName = `the-menu-${menu.start}.ics`;
    const fileLink = `<a href="#" id="icsFile">download the calendar file</a>`;
    const wire = () => {
      $("icsFile") && ($("icsFile").onclick = (e) => { e.preventDefault(); download(icsName, menuICS(menu, profile), "text/calendar"); say("Calendar file downloaded. Open it to add your meals."); });
      $("gcalLinks") && ($("gcalLinks").onclick = (e) => { e.preventDefault(); links(gcalLinks()); });
    };
    if (dev.android || dev.notSafariIOS) {
      // Google Calendar can't import a file from the web, and apps' built-in
      // browsers (and Chrome on iPhone) can't open one in Calendar: add day by day.
      say(dev.notSafariIOS
        ? "To add the whole week to Apple Calendar at once, open The Menu in Safari and tap Calendar there. Or add it day by day to Google Calendar:"
        : "Tap each day to add it to Google Calendar.");
      links(gcalLinks() + (dev.notSafariIOS ? "" : `<p class="note c">Using another calendar app? ${fileLink}</p>`));
      wire();
      return;
    }
    if (dev.iOS) {
      // Ask which calendar: Apple's takes the whole week at once, Google's day by day.
      say("Which calendar do you use?");
      links(`<div class="actions center"><button class="btn ghost small" type="button" id="calApple">Apple Calendar</button><button class="btn ghost small" type="button" id="calGoogle">Google Calendar</button></div>`);
      $("calGoogle").onclick = () => {
        say("Tap each day to add it to Google Calendar.");
        links(gcalLinks() + `<p class="note c">Or the whole week at once: add your Google account in Settings → Calendar → Accounts, make it the Default Calendar, then use Apple Calendar here.</p>`);
      };
      $("calApple").onclick = async () => {
        say("Preparing your calendar…");
        if (!(await calendarFile())) return;
        say("Tap “Add All” to put your meals in Calendar.");
        links(`<p class="note c">Nothing happened? Add it <a href="#" id="gcalLinks">day by day to Google Calendar</a>.</p>`);
        wire();
      };
      return;
    }
    // Computers: download the file straight away, no round trip to the server.
    download(icsName, menuICS(menu, profile), "text/calendar");
    say("Calendar file downloaded. Open it to add your meals to Calendar or Outlook.");
    links(`<p class="note c">Use Google Calendar? <a href="#" id="gcalLinks">Add day by day instead</a></p>`);
    wire();
  };

  $("exportNotion").onclick = async () => {
    const md = menuText(menu, profile, money, { markdown: true });
    links("");
    try {
      await navigator.clipboard.writeText(md);
      // Notion turns pasted Markdown into headings, bullets and to-do checkboxes.
      say(`Copied. Open a new Notion page and paste (${dev.mobile ? "tap and hold, then Paste" : dev.mac ? "⌘V" : "Ctrl+V"}).`);
      links(`<div class="links"><a class="btn small" href="https://www.notion.so/new" target="_blank" rel="noopener">Open Notion</a></div>`);
    } catch {
      download("the-menu.md", md, "text/markdown");
      say("Downloaded. In Notion, use Import → Markdown.");
    }
  };
}

// ---------- start ----------
renderSettings(); renderEmptyText(); renderMenu();
loadDeals();
if (!LS.get("profile") && !menu) show("settings");
