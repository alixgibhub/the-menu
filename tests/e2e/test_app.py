"""Browser tests for The Menu. Run with `npm run test:e2e` (starts the app and a stand-in for Claude)."""
import datetime, urllib.parse, json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = "http://127.0.0.1:8787/"
BRUSSELS = datetime.timezone(datetime.timedelta(hours=1))
results = []

def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))

def stub_mode(m):
    path = os.path.join(HERE, "STUB_MODE")
    if m: open(path, "w").write(m)
    elif os.path.exists(path): os.remove(path)

def stub_log():
    try: return open(os.path.join(HERE, "stub.log")).read().splitlines()
    except FileNotFoundError: return []

def page_at(browser, when, ua=None):
    extra = {"user_agent": ua} if ua else {}
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, timezone_id="Europe/Brussels",
                              permissions=["clipboard-read", "clipboard-write"], accept_downloads=True, **extra)
    pg = ctx.new_page()
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    pg.on("dialog", lambda d: (pg.errors.append("dialog: " + d.message), d.dismiss()))
    pg.clock.install(time=when)
    pg.goto(URL); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(800)
    return pg

def setup_and_print(pg, stores=("Lidl",)):
    pg.click("#tab-settings")
    while pg.locator("#storeChips .chip.on").count(): pg.locator("#storeChips .chip.on").first.click()
    for s in stores: pg.click(f"#storeChips >> text={s}")
    pg.click("#saveBtn"); pg.wait_for_timeout(1300)
    pg.click("#makeBtn1")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    pg.wait_for_timeout(300)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-proxy-server"])

    # ---- first visit, a full print on a Saturday ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    check("first visit opens on settings", pg.locator("#view-settings").is_visible())
    check("bottom bar: Menu, Shopping list, Recipes, Settings",
          [t.strip().lower() for t in pg.locator(".tabs button").all_inner_texts()] == ["menu", "shopping list", "recipes", "settings"])
    bar = pg.locator(".tabs").bounding_box()
    check("the bar sits at the bottom of the screen", abs((bar["y"] + bar["height"]) - 844) <= 1)
    stub_mode(None); before = len(stub_log())
    setup_and_print(pg)
    check("menu prints", pg.locator("#menuOut").is_visible())
    check("on a Saturday it plans the coming week", pg.locator(".week .date").first.inner_text().strip().lower() == "16 nov",
          pg.locator(".week .date").first.inner_text())
    check("seven day receipts", pg.locator(".week:not(.picks) .card").count() == 7)
    picks = pg.locator(".week.picks .card")
    lunch1 = pg.locator(".week:not(.picks) .card").first.locator(".meal[data-meal=lunch] b.what").inner_text().lower()
    check("chef's picks are two tickets: the dishes with their days, then the tips",
          picks.count() == 2 and "suggests" in picks.nth(0).inner_text().lower()
          and lunch1 in picks.nth(0).inner_text().lower() and "(lunch" not in picks.nth(0).inner_text().lower()
          and "tips" in picks.nth(1).inner_text().lower() and picks.nth(1).locator(".pick").count() == 4)
    day1 = pg.locator(".week:not(.picks) .card").first
    check("day tickets: bold dish names with bullet-point ingredients",
          day1.locator(".meal b.what").count() >= 1 and day1.locator(".ingredients li").count() >= 3
          and ":" not in day1.locator(".meal b.what").first.inner_text())
    check("each dish is listed once", picks.nth(0).inner_text().lower().count(lunch1) == 1, lunch1)
    check("asks Claude for structured output", any("structured=true" in l for l in stub_log()[before:]))
    check("Change something sits under the chef's picks",
          pg.evaluate("document.querySelector('.week.picks').nextElementSibling.querySelector('[data-open=all]') !== null"))

    pg.click("#tab-list"); pg.wait_for_timeout(200)
    items = pg.locator(".shop .item")
    texts = items.all_inner_texts()
    invented = [t for t in texts if "Invented promo".upper() in t.upper()]
    check("invented promo loses its Promo stamp", invented and "PROMO" not in invented[0].upper().replace("INVENTED PROMO", ""), invented)
    plan = pg.evaluate("JSON.parse(localStorage['themenu:menu']).plan")
    real = [i for s in plan["shopping"] for i in s["items"] if i.get("promo")]
    check("real deals keep Promo with the database's end date", all(i.get("until") != "2099-01-01" for i in real), real)
    check("shopping list has its banner", pg.locator(".shop .week-banner").count() == 1)
    check("this week's deals sit under the list", pg.locator("#view-list #dealsCard").is_visible())
    drift = pg.evaluate("""()=>{const W=document.documentElement.clientWidth;let worst=0;
      document.querySelectorAll('#dealsCard td').forEach(e=>{const r=e.getBoundingClientRect();worst=Math.max(worst,r.right-W,-r.left)});return worst}""")
    check("a long deals list stays on screen (no tilt drift)", drift <= 0, drift)
    good = pg.locator("#listOut .line.good")
    check("under budget is green", "under budget" in good.first.inner_text().lower()
          and pg.eval_on_selector("#listOut .line.good", "e => getComputedStyle(e).color") == "rgb(29, 122, 62)")
    check("money saved with promos is shown", any("saved with promos" in t.lower() for t in good.all_inner_texts()), good.all_inner_texts())

    items.first.locator("input").check(); pg.reload(); pg.wait_for_timeout(600); pg.click("#tab-list")
    check("ticks survive a reload", pg.locator(".shop .item input").first.is_checked())

    pg.click("#tab-menu"); before = len(stub_log())
    pg.click("[data-open=all]"); pg.fill("[data-box=all] textarea", "no lentils"); pg.click("[data-apply=all]")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    check("Change something reprints the week", len(stub_log()) > before and pg.locator("#menuOut").is_visible())

    pg.click("#exportNotion"); pg.wait_for_timeout(300)
    md = pg.evaluate("navigator.clipboard.readText()")
    check("Notion export copies Markdown with to-dos", md.startswith("# The Menu") and "- [ ]" in md)
    check("no page errors (Saturday run)", not pg.errors, pg.errors)
    pg.context.close()

    # ---- shops left out: the chef says why ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); setup_and_print(pg, stores=("Lidl", "Colruyt"))
    pg.click("#tab-list")
    check("a shop left out: the chef explains on the list",
          pg.locator(".chef-note").count() == 1 and "one trip" in pg.inner_text(".chef-note").lower())
    pg.context.close()

    # ---- redo only the shopping list with other shops (one is closed) ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); setup_and_print(pg, stores=("Lidl", "Colruyt"))
    meals_before = pg.inner_text(".week:not(.picks)")
    pg.click("#tab-list"); pg.locator("#listOut .item input").first.check()
    check("the list starts at Lidl", "lidl" in pg.inner_text("#listOut .store-name").lower())
    pg.click("#shopChangeBtn")
    check("Change shops shows the country's shops, yours ticked",
          pg.is_visible("#shopChips") and pg.locator("#shopChips .chip.on").count() == 2)
    check("two choices: their best deals, or the same ingredients",
          pg.is_visible("#shopDealsBtn") and pg.is_visible("#shopSameBtn") and "change your menu" in pg.inner_text("#shopChangeBox").lower())
    pg.click("#shopChips >> text=Lidl"); pg.click("#shopSameBtn")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    pg.wait_for_timeout(300)
    check("list redone at the shop that's open, on the list tab",
          pg.is_visible("#view-list") and "colruyt" in pg.inner_text("#listOut .store-name").lower())
    check("ticks start afresh on the new list", pg.locator("#listOut .item input:checked").count() == 0)
    pg.click("#tab-menu")
    check("the meals stay exactly the same", pg.inner_text(".week:not(.picks)") == meals_before)
    pg.click("#tab-list"); pg.click("#shopChangeBtn"); pg.click("#shopChips >> text=Lidl")
    before = len(stub_log()); pg.click("#shopDealsBtn")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    sent = [l for l in stub_log()[before:] if not l.startswith(("dishes ", "promos "))]
    check("their best deals: a new menu for the same week, asked without keeping the meals",
          pg.is_visible("#view-menu") and len(sent) == 1 and "keepmeals=false" in sent[0]
          and "week of" in pg.inner_text(".week.picks").lower())
    pg.click("#tab-settings")
    check("settings keep both shops", pg.locator("#storeChips .chip.on").count() == 2)
    pg.context.close()

    # ---- budget first: the budget is a hard stop ----
    stub_mode("pricey"); before = len(stub_log())
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); setup_and_print(pg)
    sent = stub_log()[before:]
    pg.click("#tab-list")
    check("over budget: the chef is asked to trim, and the list fits",
          any("trim=true" in l for l in sent) and "wagyu" not in pg.inner_text("#listOut").lower()
          and pg.locator(".over-note").count() == 0, sent)
    pg.context.close()
    stub_mode("pricey-always"); before = len(stub_log())
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); setup_and_print(pg)
    sent = stub_log()[before:]
    pg.click("#tab-list")
    check("still over after two tries: stops trimming and says so in red",
          sum("trim=true" in l for l in sent) == 2 and pg.locator(".over-note").count() == 1)
    pg.context.close()
    stub_mode(None)

    # ---- deals that start later in the week, and one country's deals at a time ----
    asked = []
    def later_deals(route):
        asked.append(route.request.url)
        data = route.fetch().json()
        for d in data["stores"].get("BE/Lidl", []): d["validFrom"] = "2026-11-19"
        route.fulfill(json=data)
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    pg.route("**/api/deals*", later_deals); pg.reload(); pg.wait_for_timeout(800)
    setup_and_print(pg)
    check("the app asks for one country's deals", asked and all("country=BE" in u for u in asked), asked)
    pg.click("#tab-list"); pg.wait_for_timeout(200)
    promo = [t for t in pg.locator(".shop .item").all_inner_texts() if "PROMO" in t.upper() and "INVENTED" not in t.upper()]
    check("a promo that starts Thursday says so on the list", promo and "from thu 19 nov" in promo[0].lower(), promo)
    check("the banner explains the 'from' items", 'marked "from"' in pg.inner_text(".shop .week-banner").lower(), pg.inner_text(".shop .week-banner"))
    check("the deals table shows the start day", "from thu 19/11" in pg.inner_text("#dealsOut").lower())
    pg.click("#tab-settings"); pg.click("#countryChips >> text=France"); pg.wait_for_timeout(800)
    check("switching country loads that country's deals", any("country=FR" in u for u in asked)
          and "colruyt" not in pg.inner_text("#dealsOut").lower(), asked)
    check("no page errors (later deals)", not pg.errors, pg.errors)
    pg.context.close()

    # ---- classic dishes: style labels, favourites and never again ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    stub_mode(None); before = len(stub_log())
    setup_and_print(pg)
    ids = [l for l in stub_log()[before:] if l.startswith("dishes ")]
    offered = ids[-1].split("ids=")[1].split(" ")[0].split(",") if ids else []
    check("the prompt offers Belgian classics", "be-stoofvlees" in offered and "fr-pot-au-feu" not in offered, ids)
    first = pg.locator(".week:not(.picks) .card").first
    check("meals show their style", "classic belgian" in first.inner_text().lower() or "weeknight" in first.inner_text().lower(), first.inner_text())
    check("a dish id that isn't on the list gets no buttons",
          first.locator(".meal").nth(1).locator(".taste").count() == 0 and first.locator(".meal").nth(2).locator(".taste").count() == 1)
    dinner = first.locator(".meal[data-meal=dinner]")
    fav_id = dinner.locator("[data-fav]").get_attribute("data-fav")
    dinner.locator("[data-fav]").click(); pg.wait_for_timeout(200)
    check("💙 marks the dish as a favourite", pg.locator(".week:not(.picks) .card").first.locator(".meal[data-meal=dinner] [data-fav]").get_attribute("aria-pressed") == "true")
    nope = pg.locator(".week:not(.picks) .card").nth(1).locator(".meal[data-meal=dinner]")
    nope_id = nope.locator("[data-never]").get_attribute("data-never")
    nope.locator("[data-never]").click(); pg.wait_for_timeout(200)
    check("👎 strikes the dish through",
          pg.locator(".week:not(.picks) .card").nth(1).locator(".meal[data-meal=dinner] [data-never]").get_attribute("aria-pressed") == "true"
          and "nope" in (pg.locator(".week:not(.picks) .card").nth(1).locator(".meal[data-meal=dinner]").get_attribute("class") or ""))
    pg.reload(); pg.wait_for_timeout(600)
    taste = pg.evaluate("JSON.parse(localStorage['themenu:taste'])")
    check("favourites and never-agains survive a reload", taste["fav"] == [fav_id] and taste["never"] == [nope_id], taste)
    pg.click("#tab-settings")
    check("settings list your dishes", "favourites" in pg.inner_text("#tasteOut").lower() and "never again" in pg.inner_text("#tasteOut").lower(),
          pg.inner_text("#tasteOut"))
    pg.click("#tab-list"); before = len(stub_log()); pg.click("#remakeBtn")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    ids = [l for l in stub_log()[before:] if l.startswith("dishes ")]
    check("the next menu stars the favourite and leaves out the never-again",
          ids and f"fav={fav_id}" in ids[-1] and nope_id not in ids[-1].split("ids=")[1].split(" ")[0].split(","), ids)
    pg.click("#tab-settings"); pg.locator(f"#tasteOut [data-forget='{nope_id}']").click(); pg.wait_for_timeout(200)
    check("a dish can be taken off the list in settings",
          pg.evaluate("JSON.parse(localStorage['themenu:taste']).never") == [])
    check("no page errors (dishes)", not pg.errors, pg.errors)
    pg.context.close()

    # ---- recipes: browse, filter, photos from (a stand-in) Wikipedia, hearts ----
    wiki_calls = []
    PIC = "data:image/svg+xml," + urllib.parse.quote("<svg xmlns='http://www.w3.org/2000/svg' width='4' height='3'><rect width='4' height='3' fill='#c84'/></svg>")
    def fake_wiki(route):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(route.request.url).query)
        wiki_calls.append(q.get("prop", [""])[0])
        titles = q["titles"][0].split("|")
        if q["prop"][0] == "pageimages":
            # Waterzooi as asked; "Hutspot" through a redirect; nothing else has a photo
            pages = [{"title": "Waterzooi", "pageimage": "Waterzooi_bowl.jpg", "thumbnail": {"source": PIC}}] if "Waterzooi" in titles else []
            redirects = []
            if "Hutspot" in titles:
                redirects = [{"from": "Hutspot", "to": "Hotchpotch"}]
                pages.append({"title": "Hotchpotch", "pageimage": "Hutspot.jpg", "thumbnail": {"source": PIC}})
            pages += [{"title": t} for t in titles if t not in ("Waterzooi", "Hutspot")]
            body = {"query": {"redirects": redirects, "pages": pages}}
        else:
            body = {"query": {"normalized": [{"from": t, "to": t.replace("_", " ")} for t in titles],
                              "pages": [{"title": t.replace("_", " "), "imageinfo": [{"extmetadata": {
                                  "Artist": {"value": "<a href='x'>Test Photographer</a>"}, "LicenseShortName": {"value": "CC BY-SA 4.0"}}}]} for t in titles]}}
        route.fulfill(json=body, headers={"access-control-allow-origin": "*"})

    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    pg.context.route("https://en.wikipedia.org/w/api.php*", fake_wiki)
    setup_and_print(pg)
    pg.click("#tab-recipes"); pg.wait_for_timeout(800)
    cards = pg.locator("#recipesOut .recipe")
    total = cards.count()
    check("Recipes shows every dish", total >= 200 and pg.inner_text("#rCount").lower() == f"{total} recipes", total)
    check("your country's classics come first", "belgian" in cards.first.locator(".r-meta").inner_text().lower())
    check("Wikipedia is asked for photos, then credits", wiki_calls[:1] == ["pageimages"] and "imageinfo" in wiki_calls, wiki_calls)
    zooi = pg.locator("#recipesOut .recipe[data-id='be-waterzooi']")
    check("a dish with a free photo shows it, with the photographer and licence",
          zooi.locator("img").count() == 1 and "test photographer, cc by-sa 4.0" in zooi.locator(".r-credit").inner_text().lower()
          and "Waterzooi_bowl.jpg" in (zooi.locator(".r-credit").get_attribute("href") or ""))
    check("a photo found through a redirect lands on the right dish",
          pg.locator("#recipesOut .recipe[data-id='nl-hutspot'] img").count() == 1)
    check("dishes without a photo get a drawn tile",
          pg.locator("#recipesOut .recipe[data-id='be-stoemp'] img").count() == 0
          and pg.locator("#recipesOut .recipe[data-id='be-stoemp'] .r-emoji").inner_text().strip() != "")
    pg.select_option("#rCuisine", "Spanish"); pg.wait_for_timeout(150)
    metas = pg.locator("#recipesOut .r-meta").all_inner_texts()
    check("cuisine filter", metas and all(m.lower().startswith("spanish") for m in metas), metas[:3])
    pg.select_option("#rTime", "20"); pg.wait_for_timeout(150)
    mins = [int(m.split("·")[1].strip().split()[0]) for m in pg.locator("#recipesOut .r-meta").all_inner_texts()]
    check("time filter keeps quick dishes only", mins and max(mins) <= 20, mins)
    pg.select_option("#rCuisine", ""); pg.select_option("#rTime", "0"); pg.fill("#rSearch", "leek"); pg.wait_for_timeout(150)
    found = pg.locator("#recipesOut .recipe").all_inner_texts()
    check("search finds dishes by ingredient", found and all("leek" in t.lower() for t in found), len(found))
    pg.fill("#rSearch", "")
    pg.locator("#recipesOut .recipe[data-id='be-stoemp'] [data-heart]").click(); pg.wait_for_timeout(150)
    check("a heart turns red and is saved",
          pg.locator("#recipesOut .recipe[data-id='be-stoemp'] .r-heart.on").count() == 1
          and pg.evaluate("JSON.parse(localStorage['themenu:taste']).fav") == ["be-stoemp"])
    pg.click("#rShow >> text=Favourites"); pg.wait_for_timeout(150)
    check("💙 Favourites shows only hearted dishes",
          [e.get_attribute("data-id") for e in pg.locator("#recipesOut .recipe").all()] == ["be-stoemp"])
    pg.click("#tab-settings")
    check("a hearted recipe is listed in settings", "stoemp" in pg.inner_text("#tasteOut").lower())
    before = len(stub_log()); pg.click("#tab-list"); pg.click("#remakeBtn")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    sent = [l for l in stub_log()[before:] if l.startswith("dishes ")]
    check("the next menu gets the hearted recipe as a favourite", sent and "fav=be-stoemp" in sent[-1], sent)
    n = len(wiki_calls); pg.reload(); pg.wait_for_timeout(500); pg.click("#tab-recipes"); pg.wait_for_timeout(500)
    check("photos are remembered: Wikipedia isn't asked again on the next visit",
          len(wiki_calls) == n and pg.locator("#recipesOut .recipe[data-id='be-waterzooi'] img").count() == 1, wiki_calls)
    check("no page errors (recipes)", not pg.errors, pg.errors)
    pg.context.close()

    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    pg.context.route("https://en.wikipedia.org/**", lambda r: r.abort())
    pg.click("#tab-recipes"); pg.wait_for_timeout(800)
    check("without Wikipedia, recipes still show, all as drawn tiles",
          pg.locator("#recipesOut .recipe").count() >= 200 and pg.locator("#recipesOut .recipe img").count() == 0)
    pg.context.close()

    # ---- settings save as you go: a loyalty card ticked and left without Save stays ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    pg.click("#saveBtn"); pg.wait_for_timeout(1200)
    pg.click("#tab-settings"); pg.locator("#cardChips .chip").first.click()
    card = pg.locator("#cardChips .chip.on").first.inner_text()
    pg.fill("#dislikes", "coriander"); pg.locator("#dislikes").blur()
    pg.click("#tab-menu"); pg.reload(); pg.wait_for_timeout(700); pg.click("#tab-settings")
    check("a ticked loyalty card is kept without pressing Save",
          [t for t in pg.locator("#cardChips .chip.on").all_inner_texts()] == [card], card)
    check("typed settings are kept without pressing Save", pg.input_value("#dislikes") == "coriander")
    shop = pg.locator("#storeChips .chip.on").first
    shop_name = shop.inner_text(); shop.click(); pg.locator(f"#storeChips .chip >> text={shop_name.split(']')[-1].strip()}").click()
    check("unticking and reticking a shop keeps its card", pg.locator("#cardChips .chip.on").count() == 1)
    check("no page errors (settings saved as you go)", not pg.errors, pg.errors)
    pg.context.close()

    # ---- budget first: a menu that leaves the deals out goes back to the chef ----
    stub_mode("nodeals"); before = len(stub_log())
    def test_week_deals(route):
        # the browser's clock is frozen in November: move Lidl's real deals into that week
        data = route.fetch().json()
        for d in data["stores"].get("BE/Lidl", []): d["validFrom"], d["validTo"] = "2026-11-14", "2026-11-22"
        route.fulfill(json=data)
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS))
    pg.route("**/api/deals*", test_week_deals); pg.reload(); pg.wait_for_timeout(800)
    setup_and_print(pg)
    sent = [l for l in stub_log()[before:] if l.startswith("promos ")]
    pg.click("#tab-list")
    check("no deals used: the chef is asked again, deals first, and the list has them",
          len(sent) == 2 and sent[0].endswith("used=0") and not sent[1].endswith("used=0")
          and pg.locator("#listOut .item .stamp", has_text="Promo").count() >= 1, sent)
    pg.context.close()
    stub_mode(None)

    # ---- settings say how many deals each chosen shop has ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); pg.wait_for_timeout(600)
    hint = pg.inner_text("#storeDeals").lower()
    check("settings show deals per chosen shop", hint and ("deals now" in hint or "no deals for" in hint), hint)
    pg.locator("#storeChips .chip:not(.on)", has_text="Bio-Planet").click(); pg.wait_for_timeout(100)
    check("a shop without deals is named", "no deals for bio-planet" in pg.inner_text("#storeDeals").lower(), pg.inner_text("#storeDeals"))
    pg.context.close()

    # ---- anything left from last week ----
    pg = page_at(b, datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)); setup_and_print(pg)
    pg.click("#tab-list")
    check("one shop for all: no chef's note about shops", pg.locator(".chef-note").count() == 0)
    pg.click("#tab-menu")
    check("this week: no leftovers question", not pg.is_visible("#leftOut"))
    check("New week button sits under the tabs once there's a menu", pg.is_visible("#newWeekBtn"))
    pg.click("#tab-list"); pg.click("#newWeekBtn"); pg.wait_for_timeout(300)
    check("New week: opens My menu and asks what's left first",
          pg.is_visible("#view-menu") and pg.is_visible("#leftOut") and pg.is_hidden("#progress"))
    pg.click("#leftPrint")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    check("New week: prints a fresh menu and list", pg.is_visible("#menuOut") and not pg.is_visible("#leftOut"))
    pg.clock.set_system_time(datetime.datetime(2026, 11, 20, 18, 0, tzinfo=BRUSSELS)); pg.reload(); pg.wait_for_timeout(600)
    pg.click("#tab-list"); pg.click("#remakeBtn"); pg.wait_for_timeout(300)
    check("Friday, New menu: asks about leftovers before printing",
          pg.is_visible("#leftOut") and pg.is_hidden("#progress"))
    pg.clock.set_system_time(datetime.datetime(2026, 11, 24, 9, 0, tzinfo=BRUSSELS)); pg.reload(); pg.wait_for_timeout(600)
    chips = pg.locator("#leftChips .chip")
    check("week over: last week's likely leftovers, all unticked",
          pg.is_visible("#leftOut") and chips.count() == 3 and pg.locator("#leftChips .chip.on").count() == 0)
    pg.click("#leftChips >> text=2 leeks"); pg.fill("#leftOther", "half a cabbage")
    pg.click("#leftPrint")
    pg.wait_for_function("document.querySelector('#progress').classList.contains('hidden')", timeout=30000)
    check("after printing, the question is gone", not pg.is_visible("#leftOut"))
    pg.click("#tab-list"); pg.wait_for_timeout(300)
    used = [t for t in pg.locator("#listOut .line.good").all_inner_texts() if "used up" in t.lower()]
    check("the list says what was used up from last week",
          bool(used) and "last week" in used[0].lower() and "leeks" in used[0].lower() and "cabbage" in used[0].lower() and "feta" not in used[0].lower(), used)
    pg.context.close()

    # ---- calendar export on a computer, on iPhone Safari, and in Instagram's browser ----
    sat = datetime.datetime(2026, 11, 14, 11, 0, tzinfo=BRUSSELS)
    pg = page_at(b, sat); setup_and_print(pg)
    with pg.expect_download() as dl:
        pg.click("#exportCalendar")
    ics = open(dl.value.path(), encoding="utf-8").read()
    check("computer: the calendar file downloads with every meal",
          ics.startswith("BEGIN:VCALENDAR") and ics.count("BEGIN:VEVENT") >= 7 and ics.rstrip().endswith("END:VCALENDAR"))
    pg.context.close()

    IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    pg = page_at(b, sat, IPHONE); setup_and_print(pg)
    try:
        pg.click("#exportCalendar")
        with pg.expect_response(lambda r: "/api/calendar/" in r.url, timeout=8000) as r:
            pg.click("#calApple")
        resp = r.value
        check("iPhone Safari: opens a calendar link that Calendar can read",
              resp.status == 200 and resp.headers.get("content-type", "").startswith("text/calendar"))
    except Exception as e:
        check("iPhone Safari: opens a calendar link that Calendar can read", False, str(e))
    pg.context.close()
    pg = page_at(b, sat, IPHONE); setup_and_print(pg)
    pg.click("#exportCalendar"); pg.click("#calGoogle"); pg.wait_for_timeout(200)
    check("iPhone with Google Calendar: one Google Calendar link per day",
          pg.locator("#exportLinks a[href*='calendar.google.com']").count() >= 7)
    pg.context.close()

    INSTAGRAM = IPHONE.replace("Safari/604.1", "Instagram 350.0.0.0 (iPhone15,2; iOS 18_1)")
    pg = page_at(b, sat, INSTAGRAM); setup_and_print(pg)
    pg.click("#exportCalendar"); pg.wait_for_timeout(300)
    check("Instagram's browser: says to open in Safari and offers Google Calendar day links",
          "safari" in pg.inner_text("#exportMsg").lower()
          and pg.locator("#exportLinks a[href*='calendar.google.com']").count() >= 7)
    pg.context.close()

    # ---- the API rejects the schema: the app still gets a menu ----
    pg = page_at(b, datetime.datetime(2026, 11, 10, 11, 0, tzinfo=BRUSSELS))
    stub_mode("reject-schema"); before = len(stub_log())
    setup_and_print(pg)
    log = stub_log()[before:]
    check("falls back without the schema if the API rejects it",
          pg.locator("#menuOut").is_visible() and any("structured=false" in l for l in log), log)
    check("on a Tuesday it plans this week", pg.locator(".week .date").first.inner_text().strip().lower() == "9 nov")
    pg.context.close()

    # ---- the menu service hiccups once: one quiet retry, then the menu ----
    marker = os.path.join(HERE, "STUB_FAILED_ONCE")
    if os.path.exists(marker): os.remove(marker)
    stub_mode("overloaded-once"); before = len(stub_log())
    pg = page_at(b, datetime.datetime(2026, 12, 29, 9, 44, tzinfo=BRUSSELS)); setup_and_print(pg)
    check("a hiccup is retried once and the menu still prints",
          pg.locator("#menuOut").is_visible() and len([l for l in stub_log()[before:] if l.startswith("request ")]) >= 2)
    pg.context.close()
    stub_mode(None)
    if os.path.exists(marker): os.remove(marker)

    # ---- an empty reply is an error, not a blank menu ----
    pg = page_at(b, datetime.datetime(2026, 11, 10, 11, 0, tzinfo=BRUSSELS))
    stub_mode("empty")
    setup_and_print(pg)
    check("an empty reply shows an error with its reason", not pg.locator("#menuOut").is_visible()
          and "incomplete" in pg.inner_text("#emptyText").lower() and "(bad_menu)" in pg.inner_text("#emptyText").lower(), pg.inner_text("#emptyText"))
    pg.context.close()
    stub_mode(None)
    b.close()

for name, ok, detail in results:
    print(("✓ " if ok else "✗ ") + name + ("" if ok or not detail else f"\n    {detail}"))
failed = sum(1 for _, ok, _ in results if not ok)
print(f"{len(results) - failed} passed, {failed} failed")
sys.exit(1 if failed else 0)
