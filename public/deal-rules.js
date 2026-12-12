// Which deals a household can use, in one place for the server (what the chef
// is offered) and the app (checking what the chef did with them).
import { dealKey } from "./countries.js";

export const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// "2026-12-12" → "2026-12-12" moved by n days.
export function addDays(day, n) {
  const d = new Date(day + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

// A deal needs no card, or a card they ticked, or one they typed under "other cards".
export function hasCard(deal, cards = [], otherCards = "") {
  if (!deal.card) return true;
  if (cards.includes(deal.card)) return true;
  const typed = norm(otherCards);
  return !!typed && typed.includes(norm(deal.card));
}

// Percentage saved, 0 when the deal shows no regular price.
export const savingPct = (d) => (d.was > d.price && d.price > 0 ? Math.round((1 - d.price / d.was) * 100) : 0);

// The deals one household can use for a planned week, per store, biggest saving
// first. A deal counts if it runs on any day they can shop for the week: from
// the day they shop (shopFrom, usually today) to the last planned day (lastDay).
// So on a Friday or Saturday, planning next week before next week's deals are
// out, this week's deals that run until the weekend still count: they can be
// bought now (the prompt says to keep those to things that keep).
export function usableDeals(deals, { country, stores = [], cards = [], otherCards = "" }, shopFrom, lastDay) {
  const out = {};
  for (const store of stores) {
    const list = (deals?.stores?.[dealKey(country, store)] || []).filter((d) =>
      hasCard(d, cards, otherCards) &&
      !(isDay(shopFrom) && d.validTo && d.validTo < shopFrom) &&
      !(isDay(lastDay) && d.validFrom && d.validFrom > lastDay));
    if (list.length) out[store] = list.slice().sort((a, b) => savingPct(b) - savingPct(a));
  }
  return out;
}

export const countDeals = (byStore) => Object.values(byStore).reduce((n, l) => n + l.length, 0);

// How many deals a menu should use at least, for the budget-first check: a few,
// never more than there are.
export const minPromos = (available) => Math.min(4, available);
