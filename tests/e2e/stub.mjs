// Stands in for the Claude API during browser tests.
// Writes a small menu for exactly the days the prompt asks for, using the
// prompt's first four real deals as promo items and adding one invented promo
// (which the app must strip). Modes, chosen by the file STUB_MODE in this folder:
//   "reject-schema"  answer 400 when the request carries a JSON schema
//   "empty"          answer with an empty menu
//   "nodeals"        leave the deals off the list, until asked again with "PROMOTIONS FIRST"
import http from "node:http";
import fs from "node:fs";

const here = new URL(".", import.meta.url).pathname;
const mode = () => { try { return fs.readFileSync(here + "STUB_MODE", "utf8").trim(); } catch { return ""; } };
const log = (line) => fs.appendFileSync(here + "stub.log", line + "\n");

http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const r = JSON.parse(body);
    const prompt = String(r.messages[0].content);
    const structured = !!r.output_config?.format;
    log(`request trim=${/HARD BUDGET/.test(prompt)} keepmeals=${/Keep every meal/.test(prompt)} structured=${structured} effort=${r.output_config?.effort} days=${(prompt.match(/only these: ([^.]+)\. Shop/) || [])[1]}`);
    // "overloaded-once": the first request fails like Anthropic being overloaded (529), the next works
    if (mode() === "overloaded-once" && !fs.existsSync(here + "STUB_FAILED_ONCE")) {
      fs.writeFileSync(here + "STUB_FAILED_ONCE", "1");
      res.writeHead(529, { "content-type": "application/json" });
      return res.end('{"type":"error","error":{"type":"overloaded_error","message":"Overloaded (test)"}}');
    }
    if (mode() === "reject-schema" && structured) {
      res.writeHead(400, { "content-type": "application/json" });
      return res.end('{"type":"error","error":{"type":"invalid_request_error","message":"schema rejected (test)"}}');
    }
    // the dish list in the prompt: "★ id | name | style | meals | …"
    const dishes = (prompt.split("DISHES TO COOK FROM")[1] || "").split("\nRULES")[0].split("\n").slice(1)
      .map((l) => l.replace(/^★ /, "").split(" | ")).filter((f) => f.length > 4).map(([id, name, , meals]) => ({ id, name, meals }));
    log(`dishes ids=${dishes.map((d) => d.id).join(",")} fav=${(prompt.match(/^★ [^ ]+/gm) || []).map((x) => x.slice(2)).join(",")}`);
    const of = (letter) => dishes.filter((d) => d.meals.includes(letter));
    const days = ((prompt.match(/only these: ([^.]+)\. Shop/) || [])[1] || "Mon 1").split(", ");
    const store = (prompt.match(/Supermarkets they use: ([^,\n]+)/) || [])[1] || "Lidl";
    const line = prompt.split("PROMOTIONS THEY CAN USE")[1]?.split("\n")[1] || "";
    const deals = line.startsWith("{") ? JSON.parse(line) : {};
    // The browser's clock is frozen on a test date but the server's isn't, so the
    // prompt may carry no deals for that week: then use one that runs today.
    const today = new Date().toISOString().slice(0, 10);
    const file = JSON.parse(fs.readFileSync(here + "../../public/data/deals.json", "utf8"));
    const fromPrompt = (deals[store] || []).slice(0, 4);
    const real = mode() === "nodeals" && !/PROMOTIONS FIRST/.test(prompt) ? []
      : fromPrompt.length ? fromPrompt : (file.stores[`BE/${store}`] || []).filter((d) => !d.validTo || d.validTo >= today).slice(0, 4);
    log(`promos offered=${Object.values(deals).flat().length} used=${real.length}`);
    const plan = mode() === "empty" ? { mood: [], highlights: [], days: [], snack: "—", shopping: [], notes: "" } : {
      mood: ["cosy", "frugal", "seasonal"],
      highlights: [
        { emoji: "🥕", name: "Carrots", days: "Mon & Wed", tip: "Roast hot with honey until the edges caramelise." },
        { emoji: "🫘", name: "Lentils", days: "Tue", tip: "Finish with a splash of vinegar." },
        { emoji: "🍚", name: "Rice", days: "Thu", tip: "Rinse until the water runs clear." },
        { emoji: "🥚", name: "Eggs", days: "Fri", tip: "Cook low and slow for soft eggs." },
      ],
      days: days.map((day, i) => {
        const b = of("B")[0], l = of("L")[i % Math.max(1, of("L").length)], d = of("D")[i % Math.max(1, of("D").length)];
        return {
          day,
          breakfast: `${b ? b.name : "Apple oats"}: rolled oats (80 g), apple, milk (250 ml)`, breakfastDish: b ? b.id : "",
          // the first lunch carries an id that isn't on the list: the app must drop it
          lunch: `${l ? l.name : "Lentil soup"}: red lentils (100 g), carrots, cumin`, lunchDish: i === 0 ? "made-up-dish" : l ? l.id : "",
          dinner: `${d ? d.name : `Dinner ${i + 1}`}: rice (75 g), eggs, spinach (100 g)`, dinnerDish: d ? d.id : "",
        };
      }),
      snack: "—",
      shopping: [{ store, items: [
        ...real.map((d) => ({ item: d.item, deal: d.item, qty: "1 pack", price: d.price, promo: true, until: "2099-01-01", organic: false })),
        { item: "Invented promo", qty: "1", price: 0.5, promo: true, until: "2026-01-01", organic: false },
        { item: "Red lentils", qty: "500 g", price: 1.79, promo: false, organic: false },
        { item: "Rice", qty: "1 kg", price: 1.39, promo: false, organic: false },
        // over-budget tests: a pricey item, dropped when asked to trim (unless "pricey-always")
        ...((mode() === "pricey" && !/HARD BUDGET/.test(prompt)) || mode() === "pricey-always"
          ? [{ item: "Wagyu steak", qty: "1 kg", price: 90, promo: false, organic: false }] : []),
      ] }],
      notes: "Test menu.",
      storeNote: "Lidl has this week's best deals on almost everything, so one trip does it.",
      usedUp: ((prompt.match(/Left over from last week[^:]*: ([^\n]+)/) || [])[1] || "nothing listed") === "nothing listed" ? []
        : prompt.match(/Left over from last week[^:]*: ([^\n]+)/)[1].split(", ").map((x) => x.replace(/^about \d+ g /i, "")),
      leftovers: ["About 600 g rice", "2 leeks", "Half a block of feta"],
    };
    const out = JSON.stringify(plan);
    res.writeHead(200, { "content-type": "text/event-stream" });
    for (let i = 0; i < out.length; i += 80)
      res.write(`data: ${JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: out.slice(i, i + 80) } })}\n\n`);
    res.end();
  });
}).listen(Number(process.env.STUB_PORT || 8799));
