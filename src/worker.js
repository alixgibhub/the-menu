// The Menu — Cloudflare Worker
// Serves the static app from /public and a small API:
//   GET  /api/deals[?country=BE] this week's supermarket promotions (one country, or all)
//   POST /api/deals              replaces the hand-posted deals (needs ADMIN_TOKEN)
//   POST /api/menu               writes a weekly menu with Claude, streamed back as text
//   POST /api/calendar           keeps a menu's .ics for an hour, returns a short link
//   GET  /api/calendar/<id>.ics  that link
//   GET  /admin                  deals admin page

import { buildPrompt, cleanProfile, MENU_SCHEMA } from "./prompt.js";
import { readDeals, dealsFrom } from "./deals.js";
import { COUNTRIES } from "../public/countries.js";
import { ADMIN_HTML } from "./admin.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === "/admin") {
        return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      if (pathname === "/api/deals" && request.method === "GET") return getDeals(url, env, request);
      if (pathname === "/api/deals" && request.method === "POST") return saveDeals(request, env);
      if (pathname === "/api/menu" && request.method === "POST") return makeMenu(request, env, ctx);
      if (pathname === "/api/calendar" && request.method === "POST") return saveCalendar(request, env);
      if (pathname.startsWith("/api/calendar/") && request.method === "GET") return getCalendar(pathname, env);
      if (pathname.startsWith("/api/")) return json({ error: "not_found" }, 404);
    } catch (err) {
      console.error(err);
      return json({ error: "server_error" }, 500);
    }
    return env.ASSETS.fetch(request);
  }
};

// ---------- deals ----------
// The app asks for one country (?country=BE) and may cache it for a few minutes;
// the admin page asks for everything and always gets it fresh.
async function getDeals(url, env, request) {
  const cc = url.searchParams.get("country");
  if (cc && !COUNTRIES[cc]) return json({ error: "bad_request" }, 400);
  const res = json(await readDeals(env, request, cc));
  if (cc) res.headers.set("cache-control", "public, max-age=300");
  return res;
}

function validDealKey(key) {
  const [cc, store] = String(key).split("/");
  return !!(COUNTRIES[cc] && store && store in COUNTRIES[cc].stores);
}

function isAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  return !!env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`;
}

async function saveDeals(request, env) {
  if (!isAdmin(request, env)) return json({ error: "unauthorized" }, 401);
  const body = await request.json().catch(() => null);
  if (body && body.check) return json({ ok: true }); // password check only
  if (!body || typeof body.stores !== "object") return json({ error: "bad_request" }, 400);

  const stores = {};
  for (const [store, list] of Object.entries(body.stores)) {
    if (!validDealKey(store) || !Array.isArray(list)) continue;
    stores[store] = list.slice(0, 80).map((d) => ({
      item: String(d.item || "").slice(0, 120),
      price: Math.max(0, Number(d.price) || 0),
      validFrom: /^\d{4}-\d{2}-\d{2}$/.test(d.validFrom) ? d.validFrom : undefined,
      validTo: /^\d{4}-\d{2}-\d{2}$/.test(d.validTo) ? d.validTo : undefined,
      card: d.card ? String(d.card).slice(0, 60) : undefined,
    })).filter((d) => d.item);
  }
  // Hand-posted deals live in KV; the researched deals file is left alone.
  const deals = { updated: new Date().toISOString().slice(0, 10), stores };
  await env.MENU_KV.put("deals", JSON.stringify(deals));
  return json({ ok: true });
}

// ---------- calendar export ----------
// The browser builds the .ics and posts it here; we keep it for an hour and
// hand back a short link. Opening that link with a normal GET is what makes
// iPhone and iPad offer "Add All" in Calendar.
async function saveCalendar(request, env) {
  // Each link is a KV write, and KV writes are shared with the menu counters:
  // a few per minute per visitor is plenty for a person, and stops a script.
  if (env.CALENDAR_LIMIT) {
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const { success } = await env.CALENDAR_LIMIT.limit({ key: await hash(ip) });
    if (!success) return json({ error: "busy" }, 429);
  }
  const ics = await request.text();
  if (!ics || ics.length > 200000 || !ics.startsWith("BEGIN:VCALENDAR") || !ics.trimEnd().endsWith("END:VCALENDAR")) {
    return json({ error: "bad_request" }, 400);
  }
  const id = hex(crypto.getRandomValues(new Uint8Array(12)));
  await env.MENU_KV.put(`ics:${id}`, ics, { expirationTtl: 3600 });
  return json({ url: `/api/calendar/${id}.ics` });
}

async function getCalendar(pathname, env) {
  const id = (pathname.match(/^\/api\/calendar\/([a-f0-9]{24})\.ics$/) || [])[1];
  const ics = id && (await env.MENU_KV.get(`ics:${id}`));
  if (!ics) return new Response("This calendar link has expired. Go back to The Menu and tap Calendar again.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'inline; filename="the-menu.ics"',
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

// ---------- menu ----------
async function makeMenu(request, env, ctx) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: "not_configured" }, 503);

  const body = await request.json().catch(() => null);
  if (!body || !body.profile || !Array.isArray(body.days)) return json({ error: "bad_request" }, 400);

  const profile = cleanProfile(body.profile);
  if (!profile.stores.length) return json({ error: "no_stores" }, 400);
  const days = body.days.slice(0, 7).map((d) => String(d).slice(0, 12));
  const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const start = isDay(body.start) ? body.start : null, end = isDay(body.end) ? body.end : null;
  if (days.length < 1) return json({ error: "bad_request" }, 400);

  // Optional: the person's current menu plus the changes they want.
  let change = null;
  if (body.edits) {
    const edits = String(body.edits).replace(/[\r\n]+/g, " ").replace(/"/g, "'").trim().slice(0, 700);
    const previous = JSON.stringify(body.previous ?? null);
    if (!edits || previous.length > 20000 || !body.previous || typeof body.previous !== "object") return json({ error: "bad_request" }, 400);
    change = { edits, previous };
  }

  // Spending guard: per visitor and overall, per day. Checked now, counted only
  // once Claude has started writing, so a failed try doesn't use up the day.
  const limits = await checkLimits(request, env);
  if (limits.error) return json({ error: limits.error }, 429);

  // Only offer deals that run during the planned days.
  const deals = dealsFrom(await readDeals(env, request, profile.country), start, end);
  // Optional: what's left from last week, to use up first.
  const leftovers = String(body.leftovers ?? "").replace(/[\r\n]+/g, " ").replace(/"/g, "'").trim().slice(0, 400);
  const prompt = buildPrompt(profile, days, deals, change, leftovers, start);

  // Structured output keeps the reply valid JSON in the menu's shape. If the API
  // ever rejects the schema, ask again without it rather than fail the menu.
  let upstream = await askClaude(env, prompt, true);
  if (upstream.status === 400) {
    console.error("Claude API rejected the request with the schema:", await upstream.text().catch(() => ""));
    upstream = await askClaude(env, prompt, false);
  }

  if (!upstream.ok || !upstream.body) {
    console.error("Claude API error", upstream.status, await upstream.text().catch(() => ""));
    return json({ error: upstream.status === 429 ? "busy" : "ai_error" }, 502);
  }
  await countMenu(env, limits);

  // Turn Claude's event stream into a plain text stream for the browser.
  const { readable, writable } = new TransformStream();
  // Keep the Worker alive until the whole menu has streamed through.
  ctx.waitUntil(pipeText(upstream.body, writable));
  return new Response(readable, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}

function askClaude(env, prompt, structured) {
  return fetch(env.ANTHROPIC_URL || "https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: env.MODEL || "claude-sonnet-5-5",
      max_tokens: 12000,
      // A menu needs little reasoning: thinking only between tool calls (there are
      // none) and medium effort keep it fast, cheap, and leave the tokens for the menu.
      thinking: { type: "between_tools" },
      output_config: structured ? { effort: "medium", format: { type: "json_schema", schema: MENU_SCHEMA } } : { effort: "medium" },
      stream: true,
      messages: [{ role: "user", content: prompt }],
    }),
  });
}

async function pipeText(body, writable) {
  const writer = writable.getWriter();
  const enc = new TextEncoder();
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        let evt;
        try { evt = JSON.parse(line.slice(5)); } catch { continue; }
        if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
          await writer.write(enc.encode(evt.delta.text));
        } else if (evt.type === "error") {
          // Tell the browser the stream broke, so it can say so instead of failing silently.
          console.error("Claude stream error", JSON.stringify(evt.error));
          await writer.write(enc.encode(`\n<<STREAM_ERROR:${evt.error?.type || "unknown"}>>`));
        } else if (evt.type === "message_delta" && evt.delta?.stop_reason && evt.delta.stop_reason !== "end_turn") {
          console.error("Claude stopped early", evt.delta.stop_reason);
          await writer.write(enc.encode(`\n<<STREAM_ERROR:${evt.delta.stop_reason}>>`));
        }
      }
    }
  } catch (err) {
    console.error("stream error", err);
  } finally {
    await writer.close().catch(() => {});
  }
}

async function checkLimits(request, env) {
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const ipKey = `count:${day}:${await hash(ip)}`;
  const allKey = `count:${day}:all`;
  const [ipCount, allCount] = (await Promise.all([env.MENU_KV.get(ipKey), env.MENU_KV.get(allKey)])).map(Number);
  if (allCount >= Number(env.MENUS_PER_DAY_TOTAL || 100)) return { error: "daily_limit_all" };
  if (ipCount >= Number(env.MENUS_PER_VISITOR_PER_DAY || 10)) return { error: "daily_limit" };
  return { ipKey, allKey, ipCount, allCount };
}

async function countMenu(env, { ipKey, allKey, ipCount, allCount }) {
  const ttl = { expirationTtl: 60 * 60 * 48 };
  await Promise.all([env.MENU_KV.put(ipKey, String(ipCount + 1), ttl), env.MENU_KV.put(allKey, String(allCount + 1), ttl)]);
}

async function hash(s) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))).slice(0, 12));
}

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
