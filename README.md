# 🥕 The Menu

**A healthy weekly menu and shopping list, built around your supermarkets' deals.**

Pick your country, the supermarkets you shop at and the loyalty cards you have, set a budget and a few preferences, and The Menu plans your week of meals around this week's promotions. It also gives you a shopping list split by store, with prices.

It started as my own weekly menu in Notion. I turned it into an app so friends could use it with their own stores and cards.

## What it does

- **Nine countries.** Belgium, the Netherlands, France, Germany, Spain, Portugal, Switzerland, Mexico and the United Kingdom, each with its own supermarkets, loyalty cards, currency and local prices.
- **Finds the deals by itself.** Every week scheduled Claude tasks research every country's supermarket promotions on healthy everyday groceries for the coming week, keeps only deals with a real source, ranks them by saving and saves them to the deals database in this repo. Menus are built around the biggest savings, and card-only deals are used only if you have that card.
- **Budget or quality.** Budget builds the week from promotions, skips bulk deals for one person, and treats your budget as a hard stop. The app checks every budget menu: if the list comes out over budget, or uses fewer than a few of the deals you could use, it goes back to the chef (up to twice) and the best version is kept; still over budget, it says so in red. Quality still uses promotions but puts organic and good produce first, marked on the list.
- **One fixed week.** A menu covers Monday to Sunday and doesn't change halfway through; from Friday on, it plans the coming week. New deals arrive on Sunday, so a menu printed on Friday or Saturday also uses this week's deals that you can still buy now, for things that keep, with a "shop by" date. A banner on the menu and the shopping list says when new deals arrive and warns you to shop early if a promo price ends mid-week. Settings show how many deals each of your shops has right now.
- **Fits your week.** People, budget, which days and meals to plan, cooking time, diet, dislikes, and what's already in your fridge.
- **Less waste.** Each menu notes what will probably be left over (half a bag of rice, two leeks). When the next week comes, The Menu asks which of those are still in your kitchen, uses them up first, and the shopping list says what was used up.
- **Real dishes, not random ones.** Every meal is a recognisable dish from a list of about 220: each country's home-cooking classics (stoofvlees, caldo verde, Käsespätzle, tinga…) plus healthy weeknight dishes cooked everywhere. The chef picks the ones that fit this week's deals, diet, season and cooking time, and writes them fresh. Tap *♡ Favourite* or *Never again* under any meal: favourites come back when the deals fit, never-agains don't come back. Both are listed in your settings.
- **Recipes.** Its own tab with every dish the menus are built from, your country's first. Filter by cuisine and cooking time, search by ingredient, and heart the ones you love: favourites go on the menu whenever their ingredients are on promotion. Photos come from Wikipedia (freely licensed, credited on each one), loaded by your own browser; dishes without one get a drawn tile.
- **Chef's picks.** Two tickets to swipe through: the chef's suggestions (three words for the week and a quick look at every dish you'll cook, each once), then the chef's tips on preparing each key ingredient for the most flavour.
- **Shopping list.** Its own tab, with this week's deals underneath. Grouped by store and ticked off as you shop. Promo prices are exact; other prices are marked ≈. You can copy or print it.
- **New week.** A button at the top of the page prints a fresh menu and shopping list whenever you like, after asking what's still in your kitchen.
- **Change shops.** A shop closed today? *Change shops* on the list asks whether to switch to their best deals (a new menu) or keep the same ingredients and only redo the list for the shops you pick.
- **Change anything.** *Change something* under the chef's picks reprints the whole week: swap or drop a key ingredient and every meal, the shopping list and the prices follow. Each day receipt also has its own *Change this day* box.
- **Take it with you.** Export to Notes (the phone's share sheet: Apple Notes, Google Keep, Samsung Notes), Calendar (an .ics file with every meal; on Android, one Google Calendar link per day) or Notion (copied as Markdown, so headings and to-do checkboxes paste straight in).
- **No account needed.** Your settings and menu stay in your own browser.

## How it's built

| Part | Choice |
|---|---|
| Hosting | Cloudflare Workers with static assets, deployed from this repo on every push |
| Front end | Plain HTML, CSS and JavaScript, no framework or build step |
| Menu writing | Claude (Anthropic API), streamed so the page shows progress while it writes |
| Deals | `public/data/deals.json`, researched weekly by scheduled Claude tasks and committed to this repo |
| Spending guard | A daily limit per visitor and a daily limit overall, in KV. The overall limit counts every call Claude accepts; a visitor's limit counts a menu only once it has streamed through in full, and the app's automatic budget and deals fix-ups (up to two per menu, carried by a one-hour ticket) don't count as new menus. Calendar links are rate-limited per visitor |

The prompt is built on the server from validated settings, so the public endpoint can only write menus. It can't be used as a general AI proxy, and the API key never reaches the browser.

```
public/index.html, app.js, style.css   the app
public/export.js                       Notes, Calendar and Notion exports
public/countries.js                    countries, supermarkets, loyalty cards, currency (shared by app and server)
public/data/deals.json                 the deals database
src/worker.js                          API: /api/menu, /api/deals, /api/calendar, /admin
src/prompt.js                          settings validation and the menu prompt
src/deals.js                           reads the deals (database + your own) and cleans research
src/admin.js                           password-protected page: research status, your own deals
public/reconcile.js                    checks each promo item against the real deals
public/deal-rules.js                   which deals a household can use (shops, cards, dates), shared by app and server
public/dishes.js                       the dishes menus are built from, per country (shared by app and server)
public/photos.js                       dish photos and credits from Wikipedia, for the Recipes tab
tests/                                 unit tests (run before every deploy) and browser tests
scripts/validate-deals.mjs             checks research before it's committed
research/deal-sources.md               tested deal sources per country, read by the weekly research
wrangler.jsonc                         Cloudflare configuration
```

## Running it yourself

1. `npm install`
2. Create a `.dev.vars` file:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ADMIN_TOKEN=choose-a-password
   ```
3. `npm run dev` and open http://localhost:8787

Deploy with `npm run deploy`, or connect the repo in the Cloudflare dashboard (Workers → Create → Import a repository). Add `ANTHROPIC_API_KEY` and `ADMIN_TOKEN` as secrets under the Worker's Settings → Variables and Secrets. To change the KV namespace id or the daily limits, edit `wrangler.jsonc`.

## Logs

Every menu writes one line to the Worker's logs (Cloudflare dashboard → Workers → the-menu → Logs), for example:

```
{"event":"menu","country":"BE","stores":["Lidl","Colruyt"],"priority":"budget","offered":{"Lidl":13,"Colruyt":18},"offeredTotal":31,"promosUsed":6,"total":48.2,"noDeals":false}
```

`offered` is how many deals the chef was given per shop, `promosUsed` how many promo items the list has (before the app's own checks), and `noDeals` is true when there were deals but the chef used none. Search for `"noDeals":true` to find menus that ignored the deals. The app's retries show up as extra lines of kind `change`.

## Tests

- `npm test` runs fast checks on the deals database, the menu prompt, the menu schema and the promo matching. Cloudflare runs them before every deploy (`build.command` in `wrangler.jsonc`), so a failing test, or a broken `deals.json`, stops the deploy and the live app stays as it was.
- `npm run test:e2e` starts a local copy of the app with a stand-in for Claude and clicks through it in a browser: printing, the shopping list tab, ticks, changes, exports, the planned week, and what happens when Claude's reply is rejected or empty. Needs Python 3 with Playwright.

## Deals

The deals database is [`public/data/deals.json`](public/data/deals.json). Four scheduled Claude tasks keep it fresh, each timed to when its countries' leaflets come out:

| When (Brussels time) | Countries | Why then |
|---|---|---|
| Sunday 05:34 | Belgium, France, Germany, Switzerland | Next week's leaflets are out |
| Sunday 06:47 | Spain, Portugal, UK, Netherlands | Same, plus multi-week loyalty prices; Dutch Wednesday chains are often out by then |
| Monday 19:41 | Mexico | Tuesday and Wednesday produce deals are posted on Monday |
| Wednesday 12:19 | Belgium: Colruyt and Delhaize | Their folders start on Wednesday and Thursday |

Each task researches its countries from the tested sources in [`research/deal-sources.md`](research/deal-sources.md) (and updates that file when a source breaks or a new one works), keeps only deals with a real source, checks the result with `scripts/validate-deals.mjs` (drops junk and expired deals, ranks by saving, leaves other countries and stores it didn't research alone) and `npm test`, and commits it here. Cloudflare redeploys on every push, so new menus use the new deals straight away; menus already printed don't change.

On `/admin` (password: `ADMIN_TOKEN`) you can see when each country was last researched and add your own deals on top:

```
# BE Lidl
Salmon fillet 400 g; 4.99; 2026-11-19; Lidl Plus
```

Each line is: product; price in that country's currency; valid until; loyalty card (optional).

To add a country or a store, edit `public/countries.js`.

---

Made by Alix
