// Dish photos for the recipe browser, from English Wikipedia. The visitor's own
// browser asks Wikipedia's public API (no key, no server of ours involved) for
// each article's freely licensed lead photo, plus its author and licence for the
// credit line. Results are kept for a week, so Wikipedia is asked once a week at
// most. Anything that fails just leaves the dish with its drawn tile.

const API = "https://en.wikipedia.org/w/api.php";
const KEY = "themenu:photos";
const WEEK = 7 * 24 * 3600 * 1000;
const BATCH = 50; // the API's limit on titles per request

const query = async (params) => {
  const url = `${API}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", ...params })}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("wikipedia " + res.status);
  return (await res.json()).query || {};
};

// Follows the API's spelling fixes and redirects back to the title we asked for.
function backMap(q, asked) {
  const step = new Map([...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r.to]));
  const final = (t) => { for (let i = 0; i < 3 && step.has(t); i++) t = step.get(t); return t; };
  return new Map(asked.map((t) => [final(t), t]));
}

const text = (html) => {
  const s = new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";
  return s.replace(/\s+/g, " ").trim().slice(0, 60);
};

// wiki: {dishId: "Article title"} → {dishId: {src, file, artist, licence}}
export async function loadPhotos(wiki) {
  try {
    const cached = JSON.parse(localStorage.getItem(KEY) || "null");
    if (cached && Date.now() - cached.at < WEEK && cached.n === Object.keys(wiki).length) return cached.photos;
  } catch {}

  const byTitle = new Map();
  for (const [id, title] of Object.entries(wiki)) byTitle.set(title, [...(byTitle.get(title) || []), id]);
  const titles = [...byTitle.keys()];
  const photos = {};
  const files = new Map(); // "File:X.jpg" → [dish ids]

  for (let i = 0; i < titles.length; i += BATCH) {
    const asked = titles.slice(i, i + BATCH);
    const q = await query({ prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "480", pilicense: "free", pilimit: String(BATCH), redirects: "1", titles: asked.join("|") });
    const back = backMap(q, asked);
    for (const p of q.pages || []) {
      const ids = byTitle.get(back.get(p.title) || p.title) || [];
      if (!p.thumbnail?.source || !p.pageimage) continue;
      const file = "File:" + p.pageimage.replace(/_/g, " ");
      for (const id of ids) photos[id] = { src: p.thumbnail.source, file: p.pageimage };
      files.set(file, [...(files.get(file) || []), ...ids]);
    }
  }

  // Author and licence for each photo, for the credit line.
  const fileNames = [...files.keys()];
  for (let i = 0; i < fileNames.length; i += BATCH) {
    const asked = fileNames.slice(i, i + BATCH);
    try {
      const q = await query({ prop: "imageinfo", iiprop: "extmetadata", iiextmetadatafilter: "Artist|LicenseShortName", titles: asked.join("|") });
      const back = backMap(q, asked);
      for (const p of q.pages || []) {
        const meta = p.imageinfo?.[0]?.extmetadata || {};
        for (const id of files.get(back.get(p.title) || p.title) || []) {
          photos[id].artist = text(meta.Artist?.value);
          photos[id].licence = text(meta.LicenseShortName?.value);
        }
      }
    } catch {} // photos still show, credited to Wikipedia
  }

  try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), n: Object.keys(wiki).length, photos })); } catch {}
  return photos;
}

export const fileUrl = (file) => `https://en.wikipedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
