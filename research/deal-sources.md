# Where to find each country's deals

Tested sources for the weekly deals research. The scheduled task reads this file
before every pull. Start with the sources marked **Works**, in the order listed.
Only fall back to general searching when they come back empty, and add anything
new that works (or stops working) to this file.

Last checked by hand: 14 Nov 2026, except where noted.

## How to reach pages

- WebFetch refuses many addresses typed by hand. Find the page with WebSearch
  first (pass `allowed_domains` with the source's domain), then fetch the result
  link. Links found inside a fetched page can be fetched directly.
- Ask the fetch for "every food offer with name, pack size, offer price, regular
  price and validity dates". If a page gives no dates, take them from the
  leaflet's dates on the same site.
- A deal only counts if its price was on a page you opened. Never estimate.

## Belgium (BE)

| Source | What it gives | Status |
|---|---|---|
| promotiez.be/winkels/<store>/folders-promoties | Each store's current and next folder, with dates and links to /bekijk/aanbiedingen/<store>-folder-<id> | Works |
| promotiez.be/bekijk/aanbiedingen/<store>-folder-<id> | Every product and price in that folder, folder dates | Works |
| promotiez.be/winkels/<store>/promoties | Current deals with regular price and % off; next week's show as "Vanaf morgen geldig" with no end date, over ~9 result pages (only page 1 fetches) . On a Wednesday it shows Colruyt's new folder ("13 dagen") with regular prices; ?page=2 links repeat page 1 | Works (18 Nov 2026) |
| promotiez.be/promoties/<keyword>/<store> (e.g. /promoties/pasta/colruyt) | A table per keyword: full product name with pack size, regular price, promo price, mechanism, start and end date. The best source for Colruyt. Find keyword pages with WebSearch (allowed_domains promotiez.be, e.g. "promotiez colruyt groenten promo"); try keywords like groenten, fruit, aardappelen, vlees, kip, gehakt, vis, zalm, kaas, yoghurt, eieren, brood, rijst, pasta, tofu, diepvriesgroenten. Only take rows whose end date is on or after Monday. On Wednesday Colruyt's keyword pages don't list the new folder yet (use the store promoties page and the folder); Delhaize's already list next week's rows (e.g. /promoties/avocado, /promoties/varkenshaasje) | Works (18 Nov 2026) |
| promotiez.be/bekijk/aanbiedingen/colruyt-folder-<id> | Only ~2 products per page in the captions, so a 30-page folder gives few fresh deals: use it to find the folder dates and product names, then the keyword pages for the rest | Partial (15 Nov 2026) |
| colruyt.be/nl/acties/vers, /acties/toppromo | Dates only; products load with JavaScript | Dead end (15 Nov 2026) |
| promotiez.be/bekijk/aanbiedingen/carrefour-folder-<id> | Carrefour runs several overlapping folders (e.g. 11–23 and 18–30 Nov); check them all. Folder prices only, "Beste keuzes" box sometimes shows a regular price | Works (15 Nov 2026) |
| promotiez.be/winkels/<store>/folders-promoties for albert-heijn, jumbo, carrefour-market, spar, intermarche (folder slug intermarchy-folder-<id>), okay | Next folders with dates: AH (Mon–Sun) and Jumbo, Carrefour Market (Wed–Tue) online on Sunday; Spar Thu–Wed (captions on pages 1–4 only); Okay two-week folder. Jumbo's "Beste keuzes" box shows regular prices | Works (new, 22 Nov 2026) |
| promotiez.be/winkels/lidl/promoties on Sunday | Still shows last week's ended deals (labelled "23 uur"); /promoties/<keyword>/lidl mostly not updated yet (only kippenborstfilet had next week). Use the Lidl folder instead | Partial (22 Nov 2026) |
| promotiez.be/bekijk/aanbiedingen/aldi-dy-pliant-<id> | Aldi's French folder alongside the Dutch one; sometimes captions extra items | Works (new, 22 Nov 2026) |
| promotiez.be/winkels/lidl/promoties/<name>-promotie-<id>/ | Single Lidl offer: pack size and mechanism | Works (new, 22 Nov 2026) |
| promotiez.be/promoties/<keyword> (no store, e.g. /promoties/zalm, /gehakt, /kipfilet, /witloof) | Dated top-10 table across all stores with pack size and regular price; filled Aldi, Carrefour, Intermarché, Okay, Spar and Colruyt's next folder. WebSearch "promotiez <keyword> promoties goedkoopste aanbieding". /promoties/eieren had no supermarket rows | Works (new, 29 Nov 2026) |
| promotiez.be/winkels/<store>/locaties/<city> (colruyt/gent, intermarche/brussel) | Folder IDs and dates; Intermarché gives pack sizes. Spar: use slug spar-colruyt (spar/locaties/gent is stale) | Works (new, 29 Nov 2026) |
| promotiez.be/promoties/groenten/colruyt, /kip/colruyt | Only expired (October) rows | Dead end (29 Nov 2026) |
| promotiez.be/promoties/boni, /rund, /witloof (no store) | On Wednesday 2 Dec these already listed Colruyt's new folder (2–15 Dec) with pack size and regular price; /promoties/selection/colruyt, /zalm/colruyt, /kaas/colruyt, /yoghurt/colruyt, /appelen/colruyt had no current rows | Works (new, 2 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/delhaize-folder-3935479 and -3923371 (Feest) | Delhaize side folders (1–9 Dec; 23 Nov–31 Dec) with promo prices in captions, no regular prices. Delhaize's next weekly folder (from 3 Dec) was NOT online on Wednesday 2 Dec ("staat nog niet online") | Partial (2 Dec 2026) |
| promotiez.be/promoties/<keyword> (no store: zalmfilet, kipfilet, gehakt, aardappelen, appels, kalkoen) on Sunday | Already lists next week's Lidl, Aldi (7–12 Dec), AH (7–13), Intermarché (8–13), Carrefour and Jumbo (9–13) rows with regular price, sometimes pack size and mechanism. Best way to get "was" prices for Lidl and Aldi on Sunday. Hand-typed URLs wait 5 min for permission then fail: always WebSearch first | Works (6 Dec 2026) |
| promotiez.be/promoties/kip, /promoties/kip/aldi | Only ready meals and an oven dish, no fresh chicken | Dead end (6 Dec 2026) |
| promotiez.be/winkels/spar/locaties/leuven | Links to current Spar folders (spar-folder-<id>, 3–16 Dec); the ~38-page one has captioned prices | Works (new, 6 Dec 2026) |
| promotiez.be/winkels/delhaize/promoties | Current Delhaize deals with regular price and % off or "2de -50%"; days left instead of dates, no pack sizes | Works (6 Dec 2026) |
| promotiez.be/winkels/carrefour/folders-promoties | Several overlapping Carrefour folders (2–14, 9–13, 9–27 Dec) | Works (6 Dec 2026) |
| promotiez.be/promoties/<keyword>/delhaize (kaas, yoghurt, kip, aardappelen) and /promoties/kiwi, /scampi, /witloof on Wednesday | Already list Delhaize's next folder (10–16 Dec) with regular price and mechanism. Its folder delhaize-folder-3950337 was online with captioned promo prices (no regular prices). /zalmfilet, /varkenshaasje, /gehakt, /kippenhaasjes/delhaize had no current Delhaize rows | Works (9 Dec 2026) |
| promotiez.be/promoties/<keyword> (no store) on Sunday: zalmfilet, aardappelen, appels, kalkoen, scampi, yoghurt, witloof, champignons, kiwi, rund, boni, kaas, broccoli | Next week's Lidl, Aldi (14–19 Dec), AH, Jumbo, Intermarché rows plus current Delhaize/Colruyt/Okay/Spar rows, with regular price. Only source of Lidl/Aldi "was" prices. /kipfilet, /gehakt, /varkenshaasje, /kabeljauw, /avocado, /tomaten, /eieren, /mosselen gave nothing usable | Works (13 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/intermarchy-folder-<id>, jumbo-folder-<id> (week 51), okay-folder-<id> on Sunday | Intermarché ~40, Jumbo ~30, Okay ~15 captioned promo prices; no pack sizes or regular prices, some per piece or per 100 g (skip unclear ones) | Works (new, 13 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/colruyt-folder-<id> (Feestdagen 8–22 Dec), carrefour-folder-3945510 | Colruyt: images only, no captions; Carrefour 9–27 Dec: non-food | Dead end (13 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/albert-heijn-folder-<id>, /winkels/albert-heijn/promoties | ~4 priced food captions; promoties page only relative timers. AH keyword rows show regular price but no promo price | Partial (13 Dec 2026) |
| promotiez.be/promoties/courgette/aldi | robots_disallowed | Blocked (13 Dec 2026) |
| promotiez.be/winkels/colruyt/locaties/haaltert and promotiez.be/promoties/selection/colruyt, /boni/colruyt on Wednesday | Locaties page linked Colruyt's new folders (colruyt-folder-3965854, -3965856, 16–31 Dec) while /folders-promoties still showed the old ones; the Selection and Boni keyword pages' grid cards ("15 dagen") list the new folder with promo and often regular price (table below is stale) | Works (new, 16 Dec 2026) |
| promotiez.be/winkels/<store>/... hand-typed URLs (promoties, folders-promoties) | Permission request timed out: WebSearch for the page first, then fetch the result link | Works only via WebSearch (16 Dec 2026) |
| promotiez.be/winkels/<store>/folders-promoties on Sunday (lidl, albert-heijn, jumbo, carrefour) | Christmas week: next folders online (Lidl 21–26, AH and Jumbo 21–27 Dec, Carrefour 21 Dec–3 Jan); Intermarché, Okay, Spar next folder "nog niet online", current ones run to 24 Dec, 31 Dec, 3 Jan | Works (20 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/albert-heijn-folder-<id> | ~35 captioned promo prices in week 52 (up from ~4); no pack sizes or regular prices | Works (20 Dec 2026) |
| promotiez.be/winkels/aldi/promoties on Sunday | "Vanaf morgen geldig" cards with regular price and % off for Aldi's next week; "Over 8 dagen" previews the week after. Lidl's promoties page had only 2 food cards | Works (new, 20 Dec 2026) |
| promotiez.be/winkels/bio-planet/locaties/gent → bio-planet-folder-<id> | Bio-Planet folder (16–31 Dec): ~25 captioned prices, regular price on 3 items | Works (new, 20 Dec 2026) |
| promotiez.be/promoties/kiwi, /yoghurt, /mosselen, /grijze-garnalen, /appels, /fruit (no store) | No usable supermarket rows for Christmas week; /grijze-garnalen a stale Oct copy. /zalmfilet, /kalkoen, /scampi, /varkenshaasje, /kipfilet, /gehakt, /champignons, /aardappelen, /witloof worked. Some salmon/turkey rows are per-kg prices without a unit: skip them | Dead end (20 Dec 2026) |
| promotiez.be Aldi folder slugs | aldi-folder-week-51-3943539 was the 28 Dec–2 Jan folder; this week's was aldi-folder-week-52-3953919: check the dates, not the slug | Note (20 Dec 2026) |
| promotiez.be/winkels/delhaize/folders-promoties at Christmas | Holiday shift: weekly folder ran 17–25 Dec (Thu–Fri) and next week 52 folder delhaize-folder-3975358 runs Sat 26 Dec–Fri 1 Jan, already online on Wednesday with captioned promo prices (no regular prices). Promoties page "2 dagen" = ends 25 Dec | Works (23 Dec 2026) |
| promotiez.be/winkels/colruyt/folders-promoties on Wednesday 23 Dec | No new folder: the 16–31 Dec folders are still current, next "nog niet online" (expect 30 Dec or later) | Note (23 Dec 2026) |
| promotiez.be/promoties/champignons, /pasta/delhaize, /gerookte/delhaize, /kaas/delhaize (via WebSearch) | Delhaize rows with dates for current, Feest (to 31 Dec) and next folder (26 Dec–1 Jan); /kaas gives regular prices for 2de -50% deals. /promoties/kip/delhaize only a ready meal | Works (23 Dec 2026) |
| promotiez.be/winkels/<store>/folders-promoties on Sunday 27 Dec (lidl, aldi, jumbo, carrefour, intermarche, okay, spar, colruyt, delhaize, albert-heijn) | New Year week: Lidl and Aldi week 53 folders run Mon 28 Dec–Sat 2 Jan (Aldi Dépliant pages 6–10 from Wed 30 Dec; Aldi week 01 folder 4–9 Jan already listed); Jumbo week 53 28 Dec–3 Jan (jumbo-folder-3980364); Carrefour two new folders 28 Dec–5 Jan (3978445 food, 3978450 mostly non-food); Intermarché week 52 runs 26–31 Dec, next "nog niet online"; Okay 16–31 Dec, Spar 17 Dec–3 Jan, Colruyt 16–31 Dec, all next "nog niet online"; Delhaize next folder (after 1 Jan) not online. Fetches return stored copies from 23–26 Dec | Works (27 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/albert-heijn-folder-3981511 (week 53, via WebSearch "promotiez albert heijn folder week 53") | AH 28 Dec–3 Jan folder with ~25 captioned prices, mostly festive/snack items; not yet linked from /winkels/albert-heijn/folders-promoties (stored copy) | Works (new, 27 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/aldi-folder-week-53-3967711 and aldi-dy-pliant-3967712 | Only alt text for 4 items, one price per kg (blueberries €7.98/kg), no usable pack prices | Dead end (27 Dec 2026) |
| promotiez.be/winkels/aldi/promoties and /winkels/lidl/promoties on Sunday 27 Dec | Only last week's cards ("23 uur", ending 26 Dec); no "Vanaf morgen geldig" cards for week 53 | Dead end (27 Dec 2026) |
| promotiez.be/promoties/<keyword> (no store) on 27 Dec: zalmfilet, champignons, kipfilet, varkenshaasje, scampi, aardappelen | Gave Lidl zalmfilet 450 g with regular price, Carrefour/AH/Delhaize/Spar rows; mostly ready meals. /kiwi, /appels, /witloof, /gehakt, /broccoli, /rijst had no usable supermarket rows; /aardappelen/lidl stale (7 Dec) | Partial (27 Dec 2026) |
| promotiez.be/promoties/boni, /boni-selection/colruyt | No Colruyt rows past 20 Dec; stale | Dead end (27 Dec 2026) |
| promotiez.be/winkels/lidl/promoties/mandarijnen-promotie-43651277/ | client_error | Blocked (27 Dec 2026) |
| promotiez.be/winkels/colruyt/folders-promoties and /locaties/gent on Wednesday 30 Dec | No new Colruyt folder: still the 16–31 Dec folders, next "nog niet online" (stored copy of 16 Dec). New Year shift: expect a folder from Fri 1 Jan or later; no other site had it | Note (30 Dec 2026) |
| promotiez.be/bekijk/aanbiedingen/delhaize-folder-3986916 | Delhaize next folder runs Sat 2–Wed 6 Jan 2027 (holiday shift; regular Thu start likely back on 7 Jan). Online on 30 Dec but only generic page alt text, no captioned prices; keyword pages (/kaas, /pasta/delhaize, /witloof, /champignons, /aardappelen, /groenten, /zalmfilet) had no 2–6 Jan rows yet | Partial (30 Dec 2026) |

Store slugs: lidl, aldi, delhaize, colruyt, carrefour, albert-heijn. Aldi folder URLs look like
/bekijk/aanbiedingen/aldi-folder-week-<n>-<id>. Folder pages give no pack sizes and rarely a
regular price. Delhaize's next folder can show captions without prices on Sunday: use the current one.
Timing: Lidl and Aldi run Monday–Saturday; Delhaize Thursday–Wednesday; Colruyt
two weeks from Wednesday. Colruyt's folders don't start every Wednesday: on 25 Nov 2026 the 18 Nov–1 Dec
folder was still current and no new one was online (next expected 2 Dec). Delhaize's next folder
(delhaize-folder-<id>, "Bijna geldig") was online on Wednesday with prices in its captions; its keyword
pages showed the new rows only as "Vanaf morgen geldig" cards (25 Nov 2026). Colruyt's and Delhaize's next folders usually aren't online
on Sunday (but on 29 Nov 2026 Colruyt's 2–15 Dec folder and Jumbo's 2–8 Dec folder were already online), so a Wednesday task tops up those two stores. Lidl only shows next week's fresh-food deals from
Sunday. Every Delhaize promotion needs the SuperPlus card.

## France (FR)

| Source | What it gives | Status |
|---|---|---|
| promocatalogues.fr/magasins/<store> and /regardez/offres/… | Catalogues and individual offers with prices | Works (38 of 50 deals on 13 Nov) |
| promocatalogues.fr/magasins/<store>/catalogues-promotions | Each catalogue with dates and link; catalogue pages give names and offer prices but rarely pack size or regular price | Works (15 Nov 2026) |
| promocatalogues.fr/magasins/lidl/offres and /magasins/<store>/offres/<slug>-offre-<id>/ | Lidl offers with regular price and % off; single offer pages give pack size, regular price and exact dates | Works (new, 15 Nov 2026) |
| tiendeo.fr/<city>/<store> | A few "most clicked" products with prices, no per-item dates | Partial |
| promocatalogues.fr/offres/<category>/<store-slug> (e.g. /offres/poulet/carrefour, /offres/saumon/super-u, /offres/viande/intermarche, /offres/porc/e-leclerc) | Best source for the big supermarkets: exact start/end dates, pack size, regular price when shown. Ask for rows valid on or after Monday (pages also list old offers). Find via WebSearch; hand-typed URLs failed | Works (new, 22 Nov 2026) |
| promocatalogues.fr catalogue pages for Carrefour, E.Leclerc, Intermarché and Lidl's next catalogue | Images only, no product text; use catalogues-promotions pages for dates only. /magasins/<store>/offres and /magasins/lidl/offres now show relative validity ("3 jours") instead of dates | Dead end for prices (22 Nov 2026) |
| promocatalogues.fr/offres/<category>/auchan | On Sunday only offers ending that day; retry midweek | Partial (22 Nov 2026) |
| promocatalogues.fr/offres/poulet/lidl, /offres/poulet/aldi, /offres/porc/aldi on Sunday | Lidl's next week (Wed–Tue) and Aldi's next week (Tue–Mon) already listed with exact dates; Lidl single offer pages (/magasins/lidl/offres/<slug>-offre-<id>/) give pack size and dates. Fruit, vegetable, egg and cheese category pages were empty or stale for all stores; some big-piece meat/fish prices are per kg without saying so | Works (29 Nov 2026) |
| promocatalogues.fr/offres/<category>/monoprix | On Sunday only offers ending that day, like Auchan | Partial (29 Nov 2026) |
| promocatalogues.fr hand-typed /offres/<category>/<store> URLs | Fetch refused ("PROVENANCE_REQUIRED"); find each page with WebSearch ("promocatalogues <category> promo <Store>") | Blocked (6 Dec 2026) |
| promocatalogues.fr/offres/<poulet,saumon,viande,porc,boeuf>/<carrefour,intermarche,super-u,aldi,lidl,monoprix> on Sunday | Carrefour and Intermarché next catalogue (from 8 Dec), Lidl 10–16 Dec, Aldi 8–14 Dec listed with dates and pack sizes; Monoprix saumon/poulet show 1–13 Dec offers with regular prices. Some pages are cached copies; some Intermarché meat lacks weight (probably per kg) | Works (6 Dec 2026) |
| promocatalogues.fr/offres/<category>/e-leclerc | Stale on Sunday: latest offers end Saturday; no Leclerc deals found | Partial (6 Dec 2026) |
| promocatalogues.fr/offres/<category>/picard | robots_disallowed | Dead end (6 Dec 2026) |
| promocatalogues.fr/offres/<keyword> with no store (steak-hache, dinde, dos-de-cabillaud, oeufs, filet-de-poulet, viande-de-boeuf, crevettes-decortiquees, escalopes-de-poulet) | Top-10 table with exact dates, pack size and catalogue links; found Leclerc, Carrefour, Intermarché eggs, Lidl cod and a Picard deal missing from store pages. Only the top 10 rows are dated; many rows are non-listed chains (Thiriet, Promocash, Match) | Works (new, 13 Dec 2026) |
| promocatalogues.fr/offres/<category>/e-leclerc (saumon, viande, poulet) | Leclerc's 8–19 Dec offers with dates (stale last week) | Works (13 Dec 2026) |
| promocatalogues.fr Lidl/Aldi on Sunday | Lidl's next offers run Thu 17–Mon 21 Dec (not Wed–Tue); Aldi Tue 15–Mon 21 Dec, with pack sizes; some category pages are cached copies with old offers | Works (13 Dec 2026) |
| promocatalogues.fr/offres/<yaourt, pommes-de-terre, emmental-rape, clementine, legumes/lidl, oeufs/carrefour>; /offres/clementines/aldi | No supermarket produce or dairy rows; clementines/aldi robots_disallowed | Dead end (13 Dec 2026) |
| promocatalogues.fr/offres/poulet/auchan, /poulet/monoprix | Only offers ended by Sunday | Partial (13 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-<store>-<id> (IDs on /magasins/<store>/catalogues-promotions) for Lidl, Aldi, Carrefour, Intermarché, Super U, Auchan, Monoprix, E.Leclerc | Now return caption text: 15–50 food items each with name and offer price; regular prices only in the "meilleurs choix" box, no pack sizes; meat often per kg without saying so. Main source for fruit, veg and dairy | Works (new, 20 Dec 2026) |
| promocatalogues.fr catalogue pages Carrefour 3968826 (22 Dec–4 Jan), E.Leclerc 3962907, Lidl 3957263 | Images only, no captions | Dead end for prices (20 Dec 2026) |
| promocatalogues.fr/offres/<keyword> no store (clementine, avocat, endive, filet-de-saumon, dos-de-cabillaud, steak-hache); /offres/<saumon,poulet,viande,porc,boeuf,crevettes,fromage>/e-leclerc; /saumon/monoprix, /poulet/monoprix | Dated rows with pack sizes for next week's Lidl, Carrefour, Leclerc (15–26 Dec), Monoprix (15–31 Dec, some regular prices) | Works (20 Dec 2026) |
| promocatalogues.fr/offres/viande/intermarche, /oeufs/<intermarche,super-u>, /filet-de-poulet/<super-u,intermarche>, /legumes/e-leclerc, /avocat/e-leclerc; /magasins/<franprix,grand-frais,biocoop>/catalogues-promotions | No current rows; Franprix, Grand Frais, Biocoop catalogues ended | Dead end (20 Dec 2026) |
| promocatalogues.fr/magasins/e-leclerc/offres/<slug>-offre-<id>/ | client_error | Blocked (20 Dec 2026) |
| promocatalogues.fr Lidl/Aldi on Sunday | Christmas week: Lidl Tue 22–Sun 27 Dec, Aldi Tue 22–Mon 28 Dec | Works (20 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-lidl-3979039 (28 Dec–6 Jan) | Images only: just 2 non-food captions. Lidl fresh deals came from /offres/saumon/lidl, /offres/poulet/lidl and single offer pages (pack size, regular price, dates) | Dead end for prices (27 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-carrefour-3979122 (29 Dec–11 Jan) and -3979127 (2–18 Jan) | Carrefour's New Year catalogues now caption ~1–2 items per page with offer price (pasta, potatoes, chicken, mince, yogurt); no pack sizes or regular prices | Works (new, 27 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-e-leclerc-3974980 (22 Dec–3 Jan) | Leclerc catalogue now returns captions (~2 items/page, mostly festive); clementines, cherry tomatoes, salmon fillet, bread. Previously images only | Works (new, 27 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-intermarchy-3976595 (29 Dec–10 Jan) | ~40 captioned food items incl. fruit, veg, dairy, bread, fish. The week-53 catalogues 3976854/3976744 (29 Dec–3 Jan) are short (~10 items, festive pork/cheese, units unclear); 3979992 is non-food | Works (27 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-super-u-3979198 | ~40 captioned food items; page-2 caption says Mon 28 Dec–Sun 3 Jan while metadata says 29 Dec–10 Jan. 3979199 is non-food | Works (27 Dec 2026) |
| promocatalogues.fr/regardez/offres/catalogue-auchan-3977764 ("Nouvel an hypers", 26 Dec–10 Jan) | ~55 captioned food items; several meat/fish prices are implausibly low (salmon fillet 1.75, côte échine 0.76: likely per 100 g or card-discount remainders) — skip those | Works (new, 27 Dec 2026) |
| promocatalogues.fr/offres/<filet-de-saumon, viande, poulet> (no store) | Top-10 tables gave dated, sized rows for Intermarché (29 Dec–10 Jan), Super U (29 Dec–10 Jan), Leclerc, Carrefour (2–18 Jan); many rows are Thiriet/Match/Promocash | Works (27 Dec 2026) |
| promocatalogues.fr/magasins/aldi/offres | Only relative "3 jours" offers from the ending catalogue (to 28 Dec); use catalogue-aldi-3975366 (29 Dec–4 Jan, names and prices only) | Partial (27 Dec 2026) |
| promocatalogues.fr/offres/saumon/super-u, /poulet/monoprix | Only traiteur/festive rows and Monoprix's 15–31 Dec catalogue | Partial (27 Dec 2026) |
| New Year week timing | Lidl's catalogue runs Mon 28 Dec–Wed 6 Jan (10 days, not the usual Wed–Tue); Aldi Tue 29 Dec–Mon 4 Jan; Intermarché and Super U new catalogues from Tue 29 Dec to Sun 10 Jan; Carrefour 29 Dec–11 Jan, plus a 2–18 Jan catalogue (both already online); Auchan "Nouvel an" 26 Dec–10 Jan, next Auchan catalogue from 2 Jan; Leclerc's 22 Dec–3 Jan catalogue is current (next not yet online); Monoprix's 15–31 Dec catalogue is current, nothing newer found. Many promocatalogues pages served stored copies from 20–26 Dec. | Note (27 Dec 2026) |

## Germany (DE)

| Source | What it gives | Status |
|---|---|---|
| discounto.de/Discounter/<store> (penny_markt, aldi, aldi_sued, lidl, norma) | That week's Prospekt offers with prices and dates | Works |
| discounto.de/Prospekte/<store>-<dates> | A whole Prospekt, e.g. REWE | Works |
| discounto.de/Discounter/<store>/Angebot-Datum:naechste-woche/ (REWE: /Supermarkt/REWE/Angebot-Datum:naechste-woche/) | Next week's offers with dates; little fresh food on Sundays | Works (new, 15 Nov 2026) |
| prospektangebote.de/angebote/<product> (hackfleisch, rinder-hackfleisch, hahnchen, hahnchenbrustfilet, lachsfilet, frische-eier, tomaten, apfel, brokkoli, schweine …) | Top-10 table: store, pack size, price, regular price, exact dates across stores. Only the dated table is reliable; other lists show relative times | Works (gave most DE deals, 15 Nov 2026) |
| prospektangebote.de/geschaefte/<store>/angebote | Relative dates only | Dead end (15 Nov 2026) |
| kaufda.de/insights/<store>-prospekt-<dd-mm-yyyy>-<slug>/ (WebSearch allowed_domains kaufda.de, "kaufda insights prospekt <Monday date>") | Articles on each new Prospekt with offer prices and dates, no regular prices; online on Sunday for Edeka, Rewe, Lidl, Aldi Süd/Nord, Penny, Netto. Only source found for Rewe and Edeka prices. Rate-limits: fetch one at a time | Works (new, 22 Nov 2026) |
| prospektangebote.de/angebote/<product> (update) | Now only 1–5 current deals per page; ask for both the Top table and "Preisverlauf". Had next-week rows: hackfleisch, hackfleisch-gemischt, rinder-hackfleisch, mohren, clementinen, hahnchenschenkel, lachs, speisequark, paprika, brokkoli, eier, markenbutter. Lidl rows dated "… – 31 Dec" are long-running price cuts. "Netto" there is the other Netto chain, not Marken-Discount | Works (22 Nov 2026) |
| discounto.de/Prospekte/Anbieter:<slug>/naechste-woche/ | Teasers and PDF link only; nothing for REWE, Edeka. Discounter next-week pages useful only for penny_markt (~40 offers) and aldi (Nord) on Sunday | Partial (22 Nov 2026) |
| prospektangebote.de/geschaefte/denn-s-biomarkt/prospekte-angebote | Leaflet dates only, no prices | Dead end (22 Nov 2026) |
| kaufda.de/insights/edeka-suedbayern-prospekt-<dd-mm-yyyy>-highlights/ | Regional Edeka article with fresh vegetables and tofu (national Edeka article has few). Netto's article found only by searching "Netto Marken-Discount Prospekt <dd.mm.yyyy> Angebote" | Works (new, 29 Nov 2026) |
| prospektangebote.de/angebote/<product> on Sunday | Stale (last updated 22–25 Nov), no next-week rows from the listed stores | Partial on Sundays (29 Nov 2026) |
| prospektangebote.de/anzeigen/angebote/denns-biomarkt-prospekt-<id> | "0 Angebote", images only. prospektangebote's "Biomarkt" is a different chain | Dead end (29 Nov 2026) |
| Kaufland: discounto.de/Supermarkt/Kaufland/ (non-food only), kaufda.de/<City>/Kaufland (stale) | No food prices found; Kaufland's Prospekt may now start on Mondays | Dead end (29 Nov 2026) |
| discounto.de/Discounter/<store>/Angebot-Datum:naechste-woche/ for aldi_sued, lidl, norma | Next week's offers with week dates; Aldi Süd meat/fish with pack sizes, Lidl and Norma mostly branded or sweet. Only the first ~50 offers load | Partial (6 Dec 2026) |
| discounto.de/Discounter/aldi/Angebot-Gruppe:Obst-Gemuese/ | Aldi Nord fruit and veg with regular prices, most undated; only dated items count | Partial (new, 6 Dec 2026) |
| discounto.de/Discounter/Netto-Marken-Discount/Angebot-Datum:naechste-woche/, /Supermarkt/REWE/Angebot-Gruppe:Fleisch/ | Netto drinks and ice cream only; REWE expired offers | Dead end (6 Dec 2026) |
| kaufda.de/insights/aldi-sued-…, aldi-nord-…, lidl-…, netto-prospekt-<dd-mm-yyyy>-… | Some weeks almost no fresh food (6 Dec: Aldi Süd baking, Aldi Nord fashion, Lidl cheese, Netto bakery). Rewe, Penny, Edeka Südbayern still useful | Partial (6 Dec 2026) |
| prospektangebote.de/angebote/hahnchenbrustfilet, /hackfleisch-gemischt on Sunday | Next-week rows for Rewe, Lidl, regional Edekas with dates; frische-eier, brokkoli, clementinen stale | Partial on Sundays (6 Dec 2026) |
| meinprospekt.de/angebote/<product>/<store> | Prices and unit prices, but no per-offer dates | Dead end for dates (new, 6 Dec 2026) |
| kaufda.de/insights/<store>-prospekt-14-12-2026-… (one WebSearch "kaufda insights prospekt <dd.mm.yyyy>" found Penny, Rewe, Edeka Südbayern, national Edeka, Lidl, Aldi Süd/Nord, Norma) | Offer prices, no regular prices; Lidl/Norma/Edeka Südbayern give only start date or KW. National Edeka: fruit and bread. Netto article (search "netto prospekt <dd mm yyyy>") bakery only | Works (13 Dec 2026) |
| discounto.de/Discounter/penny_markt/Angebot-Datum:naechste-woche/ via the link on /Discounter/penny_markt/ | Next week's fruit, veg, dairy; two prices per item with no label, so don't take the higher as "was". Hand-typed URL timed out | Works via linking page (13 Dec 2026) |
| prospektangebote.de/angebote/hackfleisch-gemischt, brokkoli, clementinen, mohren, paprika, hahnchenbrustfilet, bananen, hahnchen, speisequark on Sunday | Next-week rows with labelled regular prices for Netto Marken-Discount, Aldi Nord, Edeka, Kaufland, Lidl. Ask for verbatim rows (summaries misreport dates). eier, champignons, zwiebeln, kartoffel, putenbrust, hahnchenschenkel had nothing | Works (13 Dec 2026) |
| discounto.de/Discounter/lidl/Angebot-Gruppe:Obst-Gemuese/; prospektangebote.de/anzeigen/angebote/kaufland-prospekt-<id> | Lidl: no current offers; Kaufland: dates (Sat–Fri, 13–19 Dec) and images only | Dead end (13 Dec 2026) |
| kaufda.de/insights/<store>-prospekt-21-12-2026-… ("kaufda insights prospekt 21.12.2026"; Edeka needs a second search "kaufda insights edeka prospekt <date>") | Christmas week (21–24 Dec): Lidl meat with Lidl Plus marks, Netto veg and bread with pack sizes, Aldi Nord meat and salmon, Edeka national and Südbayern produce. Rewe only cheese and drinks; Penny and Norma little fresh food | Works (20 Dec 2026) |
| discounto.de/Discounter/<aldi, aldi_sued, lidl, norma, penny_markt>/Angebot-Datum:naechste-woche/ (WebSearch "discounto <store> Angebote nächste Woche"; Penny via /Discounter/penny_markt/Schlagwort:Pronto/) | Flyer dates and pack sizes for Aldi Süd/Nord; Penny ~35 food items with app icons; two unlabelled prices per item | Works (20 Dec 2026) |
| discounto.de/Prospekte/Anbieter:REWE/naechste-woche/ and its PDF (src.discounto.de/Prospekt/REWE/<date>/…pdf) | PDF refused (proxy 403, fetch permission timeout) | Dead end (20 Dec 2026) |
| prospektangebote.de/angebote/<hackfleisch-gemischt, lachsfilet, paprika, lachs> on Sunday | Christmas-week rows with labelled regular prices for Netto Marken-Discount; brokkoli, clementinen, speisequark, butter, frische-eier, hahnchenschenkel, hahnchenbrustfilet stale | Partial (20 Dec 2026) |
| Kaufland on discounto, prospektangebote, kaufda | No food Prospekt found for 21 Dec; no kaufda article | Dead end (20 Dec 2026) |
| rewe.de/gcp/documents/…/KW_<n>_….pdf (general WebSearch) | Regional REWE Prospekt PDFs; KW 52 not found, content untested | Untested (new, 20 Dec 2026) |
| kaufda.de/insights/<store>-prospekt-28-12-2026-… (one WebSearch "kaufda insights prospekt 28.12.2026" found Rewe, Edeka, Edeka Südbayern, Lidl, Aldi Süd, Penny, Netto, Norma; Aldi Nord needed its own search) | New Year week: Rewe fruit + tofu; Edeka fruit and bread (app prices, unnamed app); Aldi Nord veg/fruit with % off; Penny fruit and dairy. Aldi Süd fruit only "tagesfrischer Preis" (no prices); Lidl mostly cheese/Bioland; Norma sausages only; Edeka Südbayern cheese only. No end dates except Rewe/Edeka/Netto (to 2 Jan) | Works (27 Dec 2026) |
| kaufda.de/Geschaefte/Kaufland (via WebSearch "Kaufland Prospekt 28.12.2026 Angebote") | Kaufland Prospekt dates (Mon 28 Dec–Sat 2 Jan) and ~6 food offers with labelled regular price and unit price (pack size derivable). First working Kaufland food source | Works (new, 27 Dec 2026) |
| kaufda.de/Geschaefte/Netto-Marken-Discount, /Geschaefte/Lidl (WebSearch allowed_domains kaufda.de) | Prospekt list with dates (Netto 28 Dec–2 Jan; Lidl 54-page 28 Dec–2 Jan, 12-page to 31 Dec, next 4–9 Jan) and "beste Angebote" with UVP/regular price and unit price; items not tied to a specific Prospekt on Lidl's page | Works (new, 27 Dec 2026) |
| kaufda.de/Geschaefte/Penny-Markt; /Geschaefte/Edeka; /Geschaefte/REWE | Penny: stale October copy; Edeka: mostly frozen bakery/snacks with regular prices; REWE: server error | Dead end (27 Dec 2026) |
| discounto.de/Discounter/<penny_markt, aldi_sued, aldi, norma>/Angebot-Datum:naechste-woche/ | Flyer dates 28 Dec–2 Jan for all four (page headers typo "02.01.2026"); Aldi Süd meat/cheese with pack sizes; Penny/Aldi Nord/Norma items mostly without pack size, two unlabelled prices; Norma app prices are "NORMA Plus App" | Works (27 Dec 2026) |
| prospektangebote.de/angebote/hackfleisch-gemischt on Sunday | Only Christmas-week (21–26 Dec) rows | Partial on Sundays (27 Dec 2026) |
| New Year week timing | every Prospekt found runs Mon 28 Dec–Sat 2 Jan 2027 (Rewe, Edeka, Lidl, Aldi Süd/Nord, Penny, Netto, Kaufland, Norma); Lidl also has a 12-page 28–31 Dec Prospekt, Edeka a Sun 27–Thu 31 Dec one. Lidl's next Prospekt (4–9 Jan) is already listed on kaufda. Denns BioMarkt not attempted (previously dead end). | Note (27 Dec 2026) |

Timing: most Prospekte run Monday–Saturday. On Sunday, discounto's next-week Prospekt pages
often show only teaser items (sweets, non-food) and PDF links.

## Switzerland (CH)

| Source | What it gives | Status |
|---|---|---|
| rappn.ch/en/offers/<store> (migros, coop, denner, lidl-switzerland, aldi-switzerland) | Per-store offers with price, regular price and end date (page 1 only). Reach via links on rappn.ch/en/compare-deals | Works (40 deals, 15 Nov 2026). Aldi page has no dates |
| rappn.ch/en/offers | Offers from Migros, Coop, Denner, Lidl, Aldi with prices, regular prices and dates | Fetch refused on 15 Nov 2026 (worked 13 Nov); use the per-store pages |
| rappn.ch/en/meat-deals-switzerland, /migros-deals-next-week-switzerland | Themed and next-week lists | Works |
| rappn.ch/en/offers/<store>/page/N | Page 2 adds meat, fish and fresh items for all four chains; Coop page 3 also useful, Migros page 3 non-food. Per-store pages show "valid until" per item, no start date | Works (new, 22 Nov 2026) |
| rappn.ch/en/lidl-deals-next-week-switzerland | Lidl's Monday-wave deals, start date but no end date | Partial (29 Nov 2026) |
| rappn.ch/en/grocery-deals-next-week-switzerland | Start days per chain only | Dead end (22 Nov 2026) |
| rappn.ch/en/offers/aldi-switzerland | No dates; data last checked 25 Sep 2026 | Dead end (22 Nov 2026) |
| aktionis.ch/vendors/<slug> (migros, coop, denner, lidl, spar, volg, coop-megastore) and /2, /3 … | Exact from–to dates, regular prices and multi-buy terms. Best for Migros (rappn's Migros pages are mostly non-food), Denner and Lidl; only source for Spar. Find via WebSearch allowed_domains aktionis.ch | Works (new, 29 Nov 2026) |
| aktionis.ch/vendors/lidl/futuredeals (/2, /3) | Next week's Lidl deals (from Thursday) with dates and mostly regular prices, online on Sunday. futuredeals for migros, denner, spar, volg: "no offers found" on Sunday | Works (new, 29 Nov 2026) |
| aktionis.ch/vendors/volg | Only the previous week's deals (to Saturday) on Sunday | Partial (29 Nov 2026) |
| rappn.ch/en/offers/coop | Coop Thu–Wed offers with pack, regular price and multi-buy; best Coop source | Works (6 Dec 2026) |
| aktionis.ch/vendors/coop, /3, /4 | Exact dates and regular prices, often no pack size; page 1 mostly drinks and ham, /3 and /4 fresh items | Partial (6 Dec 2026) |
| aktionis.ch/vendors/lidl/futuredeals/2 | Next week's Lidl staples with start date only, mostly no end date or regular price | Partial (6 Dec 2026) |
| aktionis.ch/vendors/denner?page=1-2, /3, /5 | Page 1 mostly drinks; meat, fish, cheese on /3 and /5, some per 100 g with "ca." weights. Hand-typed aktionis URLs wait 5 min then fail: WebSearch first | Works (6 Dec 2026) |
| rappn.ch/en/offers/coop/page/2 | Best Coop page: vegetables, meat, fish, tofu, pasta with regular prices. /page/3 now drinks only | Works (13 Dec 2026) |
| aktionis.ch/vendors/migros, /2; /denner /4 (produce, fish) and /5 (eggs, meat); /spar; /lidl/futuredeals | Exact dates and regular prices; Migros often per 100 g; Lidl futuredeals page 1 has full from–to dates for next week (from Thu). Find with WebSearch "aktionis <Store> Rabatte Aktionen Sonderangebote" | Works (13 Dec 2026) |
| aktionis.ch/vendors/volg, /volg/futuredeals | "Keine Angebote gefunden" on Sunday | Dead end (13 Dec 2026) |
| rappn.ch/en/offers/coop/page/2; rappn.ch/en/offers/denner | Coop: meat, fish, pasta, produce with regular prices (Thu–Wed). Denner: category previews add per-100 g beef and veal with regular prices and end dates | Works (20 Dec 2026) |
| rappn.ch/en/coop-deals-next-week-switzerland, /migros-deals-next-week-switzerland | Stale on Sunday ("Holiday week: date as per flyer") | Dead end (20 Dec 2026) |
| aktionis.ch/vendors/migros, /2; /denner/2–/5; /lidl; /lidl/futuredeals | Exact dates and regular prices. Christmas week: Migros to Thu 24 Dec (meat to 31 Dec), Lidl's next week from Wed 23 Dec. /migros/3 and /migros/futuredeals refused; /denner/futuredeals empty | Works (20 Dec 2026) |
| aktionis.ch/vendors/spar/futuredeals | Next week's Spar deals (23 Dec–6 Jan) with regular prices, online on Sunday | Works (new, 20 Dec 2026) |
| aldi-suisse.ch/de/aktionen-und-angebote/<yyyy-mm-dd> (WebSearch allowed_domains aldi-suisse.ch) | Official Aldi offers by start date; food prices, no regular price or end date. /2026-12-23 and catalog.aldi-suisse.ch flipbooks refused | Partial (new, 20 Dec 2026) |
| manor.ch/de/u/angebote-der-woche | Links only to a flyer PDF (fetch refused); /u/food-promo server error | Dead end (20 Dec 2026) |
| aktionis.ch/vendors/migros?ext=0&page=1-2 | ~65 food offers 25–31 Dec (meat 17–31 Dec) with regular prices; good fish/meat/produce | Works (27 Dec 2026) |
| aktionis.ch/vendors/migros/2, /migros/futuredeals | — | Fetch refused (permission prompt not answered, 27 Dec 2026) |
| aktionis.ch/vendors/coop/4, /coop?c=7-&page=1-3 | Stale cached copies (deals to 23 Dec) | Dead end, stale (27 Dec 2026) |
| rappn.ch/en/offers/coop (category previews) | 5 items per category incl. frozen veg, quark, bread, fish with regular price and "4+ items" terms, 24–30 Dec | Works (27 Dec 2026) |
| aktionis.ch/vendors/spar/futuredeals | "Keine Angebote gefunden" (Spar's current wave already runs 23 Dec–6 Jan) | Dead end (27 Dec 2026) |
| aktionis.ch/vendors/lidl/futuredeals | Next Lidl wave from Wed 30 Dec: prices, no end date or regular price; no pagination | Partial (27 Dec 2026) |
| aldi-suisse.ch/de/aktionen-und-angebote (index) | Links to dated pages incl. /2026-12-28 and /2026-12-30 | Works (27 Dec 2026) |
| aldi-suisse.ch/de/aktionen-und-angebote/2026-12-28, /2026-12-30 | 28 Dec: page 1 of 2, mostly snacks/drinks; 30 Dec: 3 meat items. No regular price or end date | Partial (27 Dec 2026) |
| rappn.ch/en/offers/denner | Title "24–30 Dec"; fresh-category previews with regular prices | Works (27 Dec 2026) |
| New Year week timing | Migros wave runs 25–31 Dec, Coop and Denner 24–30 Dec, Lidl 23–29 Dec then new wave from Wed 30 Dec, Aldi new waves Mon 28 and Wed 30 Dec, Spar 23 Dec–6 Jan. Denner/Migros/Spar futuredeals empty on Sunday; no Coop or Denner data yet for 31 Dec–3 Jan. | Note (27 Dec 2026) |

Note: some Denner deals are priced per 100 g; scale them to the pack.
Timing: Migros/Coop/Denner/Lidl run Thursday–Wednesday; next week's deals are not on rappn on
Sunday, so a Sunday pull only covers Monday–Wednesday. Manor, Volg and Spar are not on rappn.

## Spain (ES)

| Source | What it gives | Status |
|---|---|---|
| radarsuper.com/folletos/<chain> (dia, carrefour, lidl, aldi, alcampo, ahorramas) | Up to 60 offers per chain with price, reference price and % off; leaflet dates on radarsuper.com/folletos | Works |
| radarsuper.com/folletos/mercadona | Weekly selection of Mercadona price drops | Works. Mercadona publishes no leaflet and runs almost no promotions |
| radarsuper.com/folletos/aldi | Leaflet dates only; no prices since June 2026 | Dead end (15 Nov 2026) |
| radarsuper.com/folletos/alcampo | Leaflet dates; only a few online-price offers, mostly not fresh food | Partial (15 Nov 2026) |
| radarsuper.com/folletos/lidl/provincia/<province> | Current leaflet's offers with prices; next leaflet's dates only, not its prices (Sunday) | Partial (15 Nov 2026) |
| tiendeo.com/<city>/<store> | Leaflet dates, only a handful of products | Partial |
| tiendeo.com/<city>/eroski, /consum | Leaflet dates only; no usable food prices | Dead end (15 Nov 2026) |
| tiendeo.com/Catalogos/<id> | — | Blocked (robots) |
| carrefour.es category pages | — | Blocked (fetch refused) |
| lidl.es weekly offer pages | Category links only, no prices | Dead end |
| radarsuper.com/folletos/<chain> (dia, carrefour, alcampo) | Offers are online-price drops with no per-item dates; take dates from the chain's leaflet. Few fresh items (Dia 5, Carrefour 9, Alcampo 2 usable) | Partial (22 Nov 2026) |
| radarsuper.com/folletos/mercadona, /folletos/dia on Sunday | Nothing dated from Monday yet: Mercadona selection still last week's; Dia's next leaflet (from Wednesday) has no contents | Partial (22 Nov 2026) |
| radarsuper.com/folletos/lidl/folleto-alimentacion-<dates>-<id> | Next Lidl leaflet page, linked from /folletos/lidl/provincia/<province>; not found by WebSearch and fetch not permitted | Untested (22 Nov 2026) |
| radarsuper.com (Eroski, Consum) | No folleto pages found | Dead end (22 Nov 2026) |
| radarsuper.com/folletos/alcampo | ~60 fresh-food online offers with reference price and % off; no per-item dates, leaflet dates on the same page | Works (29 Nov 2026) |
| radarsuper.com/folletos/lidl/folleto-alimentacion-<dates>[-id], /folletos/dia/dia-<id>, /folletos/carrefour/<id>-<name> | Leaflet dates and PDF link only, no offers | Partial (29 Nov 2026) |
| Leaflet PDFs linked from radarsuper (assets.leaflets.schwarz, dia.es/tiendas/download-resources/folleto-pdf, supabase) | — | Blocked (fetch and curl refused, 29 Nov 2026) |
| tiendeo.com/<city>/ofertas/consum | A handful of items with prices, no dates | Dead end (29 Nov 2026) |
| radarsuper.com/folletos/dia | ~54 food offers with reference price and % off; current (2–8 Dec) and next leaflet dates (next has no contents on Sunday). ~10 usable fresh/basic items | Works (6 Dec 2026) |
| radarsuper.com/folletos/alcampo | 60 online offers, almost all pizza, drinks and alcohol; only 3 usable. The fresh-food offers of 29 Nov were gone | Partial (6 Dec 2026) |
| radarsuper.com/folletos/carrefour | Few reference prices; most prices labelled €/kg or €/L, ambiguous for packs. Lists current leaflets with dates | Partial (6 Dec 2026) |
| radarsuper.com/folletos/carrefour/3x2 | Product names only, no prices | Dead end (6 Dec 2026) |
| radarsuper.com/folletos/lidl/folleto-alimentacion-<dates>-<id> | Fetchable when linked from /folletos/lidl, but dates and cover only | Partial (6 Dec 2026) |
| radarsuper.com/folletos/alcampo/provincia/<province>, /d/<prov>/<city>/dia-<id>, /radar | Item names (or nothing), no prices | Dead end (6 Dec 2026) |
| tienda.consum.es/es/c/ofertas-supermercado/99999, /ofertas-supermercado/frescos/999992812, /c/despensa/arroz-pastas-legumbres/1639 (find via WebSearch allowed_domains tienda.consum.es) | Consum offers with offer price, regular price and exact from/to dates per item; page-2 links refused | Works (new, 13 Dec 2026) |
| tienda.consum.es/es/c/frescos/2812?page=N, /l/folleto-mes/f | Category pages don't mark offers; folleto-mes fetch failed | Dead end (13 Dec 2026) |
| eroski.es/tus-ofertas | 12 pages of offers with end dates, regular price, "2ª unidad" and "Solo Socios" labels; page 1 is pantry only and links to other pages aren't in the text | Partial (new, 13 Dec 2026) |
| eroski.es/ofertas/catalogos-y-folletos/<province>/<city>/ | Leaflet end dates only | Partial, dates only (13 Dec 2026) |
| radarsuper.com/folletos/dia | ~52 offers with reference price; current leaflet dates, next one empty on Sunday; ~9 usable | Works (13 Dec 2026) |
| radarsuper.com/folletos/alcampo | Fresh-food online offers back (~40 usable rows) with reference price; leaflet dates on the page | Works (13 Dec 2026) |
| radarsuper.com/folletos/lidl/folleto-alimentacion-…, /folletos/aldi/semanal-<week>-<year> | Next week's dates and page images only | Partial, dates only (13 Dec 2026) |
| radarsuper.com/folletos/carrefour | Several overlapping leaflets; only 2 of 60 offers with reference price, €/kg labels unclear | Partial (13 Dec 2026) |
| radarsuper.com/folletos/dia | ~51 offers with reference price; current leaflet 16–22 Dec, next (23–29 Dec) empty on Sunday; 9 usable | Works (20 Dec 2026) |
| radarsuper.com/folletos/alcampo | ~59 online offers with reference price, mostly pantry (legumes, pasta, canned fish); fresh-food offers gone; many overlapping leaflets, so dates unclear | Partial (20 Dec 2026) |
| radarsuper.com/folletos/carrefour | 22 basic-food offers with reference price and % off, but no per-item dates and 10 overlapping leaflets | Partial (20 Dec 2026) |
| radarsuper.com/folletos/lidl | Next leaflet dates and link; daily online offers without dates; weekly offers with dates but no pack size | Partial (20 Dec 2026) |
| eroski.es/tus-ofertas | Only drinks on the public page; asks you to log in for more | Dead end (20 Dec 2026) |
| supermercado.eroski.es category pages | — | Fetch failed (20 Dec 2026) |
| tienda.consum.es/es/c/ofertas-supermercado/frescos/999992812 | 20 fresh offers per page with offer price, regular price and exact dates | Works (20 Dec 2026) |
| tienda.consum.es/es/c/despensa/arroz-pastas-legumbres/1639 | Cached copy with offers that ended 16 Dec | Partial, stale (20 Dec 2026) |
| radarsuper.com/folletos/<chain> typed by hand | Fetch refused unless the URL first appears in a WebSearch (allowed_domains radarsuper.com) | Works via WebSearch first (27 Dec 2026) |
| radarsuper.com/folletos/dia | ~54 offers with reference price; % off matches, so the "€/kg" label is really the regular pack price; leaflet 23–29 Dec; 9 usable | Works (27 Dec 2026) |
| radarsuper.com/folletos/alcampo | 60 online offers with reference price, mostly pantry and dairy (~12 usable); no per-item dates, 15+ overlapping leaflets | Partial (27 Dec 2026) |
| radarsuper.com/folletos/carrefour | Only 3 food offers with both prices; the rest show only €/kg; 5 overlapping leaflets (REYES 18/12–07/01) | Partial (27 Dec 2026) |
| radarsuper.com/folletos/lidl | Current week's offers end 27 Dec; next leaflet (28 Dec–3 Jan) page has dates and cover only | Partial, dates only (27 Dec 2026) |
| radarsuper.com/folletos/mercadona/provincia/<prov> | Weekly selection 21–27 Dec, nothing from Monday on a Sunday | Partial (27 Dec 2026) |
| tienda.consum.es/es/c/frescos/pescaderia/2171?orderById=5&page=1&showProducts=true | 19 fish/seafood offers with offer price, regular price and from/to dates (many to 06/01/2027; dates printed MM/DD) | Works (new, 27 Dec 2026) |
| tienda.consum.es/es/c/ofertas-supermercado/frescos/999992812 page 2 | Fetch refused | Blocked (27 Dec 2026) |
| tienda.consum.es/es/c/frescos/carniceria-corte/4058, /frescos/verduras/2187?page=2, /frutas/2179?page=2 | Stale (carniceria offers ended 14 Dec) or no offers marked | Dead end (27 Dec 2026) |
| tiendeo.com/<city>/lidl | Lidl leaflet dates (Nº1 Precio 28/12–03/01), no food prices | Dead end (27 Dec 2026) |

Timing: Lidl Monday–Sunday (sometimes also a two-week leaflet); Dia Wednesday–Tuesday; Carrefour irregular (3x2 leaflet 24 Nov–10 Dec 2026).

## Portugal (PT)

| Source | What it gives | Status |
|---|---|---|
| folhetos.pt/<store> (continente, lidl, aldi, pingo-doce) and /<store>/antevisao-folheto-…-<id> | Leaflet list with dates; leaflet pages give a text summary of highlights with prices and often regular prices (Lidl Plus marked). auchan and intermarche list pages are stale (October) | Works (new, 15 Nov 2026) |
| ocacapromocoes.pt/folheto-<store>-antevisao-promocoes-<dates>/ (tags: /tag/antevisao-folheto-auchan/, -intermarche/, -continente/) | Leaflet previews with 3–4 priced highlights, no regular prices; next week's Lidl out by Sunday. Only source found for Auchan and Intermarché | Works (new, 15 Nov 2026) |
| tiendeo.pt/<city>/lidl (e.g. vendas-novas) | Only ~7 "most clicked" products, from the leaflet ending Sunday; next week's not listed with products | Partial (15 Nov 2026) |
| tiendeo.pt/ofertas-catalogos/continente, /pingo-doce | Catalogue lists and dates | Works for dates |
| feed.continente.pt/folhetos/semanal-<week>-<year>-… | The whole weekly Continente leaflet as text, with prices and discounts (week 46 = 10–16 Nov, Tue–Mon) | Fetch not permitted on 15 Nov 2026 (worked before). Find the current week by searching "feed.continente.pt folhetos semanal" |
| continente.pt/frescos/com-desconto/ | "Página não encontrada" | Dead end (15 Nov 2026) |
| radarsuper.com/pt/folhetos/<chain> (continente) | Leaflet dates only; products only in images | Works for dates (new, 15 Nov 2026) |
| folhetos.pt/continente/… | Leaflet preview with dates and highlights | Works |
| folhetos.pt/aldi/antevisao-folheto-aldi-promocoes-de-<dates>-<id> | Aldi highlights with offer and regular prices; next week out by Sunday | Works (22 Nov 2026) |
| folhetos.pt/<store>/<leaflet>/2 … /7 | Page images only, no text prices | Dead end (22 Nov 2026) |
| ocacapromocoes.pt/category/folhetos/ | Latest leaflet posts with dates, to spot new leaflets. URLs without a year can be old (check the date). Tag pages: fetch not permitted | Works (new, 22 Nov 2026) |
| feed.continente.pt/folhetos/semanal-50-2025-v4rt | Fetchable; links to the current week's leaflet, which itself was not fetchable | Partial (22 Nov 2026) |
| folhetos.pt/auchan, /intermarche | Current again (26 Nov–2 Dec leaflets); text prices, regular prices for Auchan only | Works (29 Nov 2026) |
| folhetos.pt/pingo-doce | Stale (10–16 Nov) | Dead end (29 Nov 2026) |
| ocacapromocoes.pt Pingo Doce weekly/weekend posts and /tag/antevisao-folheto-pingo-doce/ | 2–3 priced highlights, no regular prices; tag page fetchable now. Only Pingo Doce source. Search also returns last year's posts with the same dates: check the post date | Works (29 Nov 2026) |
| ocacapromocoes.pt Intermarché posts | Food offers only in images | Dead end for food (29 Nov 2026) |
| ocacapromocoes.pt/folheto-lidl-mercearia-antevisao-promocoes-de-<dates>/ | A few pantry prices for next week, no regular prices | Works (new, 29 Nov 2026) |
| folhetos.pt/lidl/antevisao-folheto-lidl-…-<id> (weekly and fim-de-semana) | Next week's Lidl leaflets out by Sunday; text covers pages 1–6 only, few food items, some regular prices, Lidl Plus marked | Works (6 Dec 2026) |
| folhetos.pt/aldi/antevisao-folheto-aldi-fim-de-semana-promocoes-<dates>-<id> | Next week's Aldi weekend (Fri–Sun) leaflet out by Sunday; meat and fish per kg, some regular prices | Works (new, 6 Dec 2026) |
| folhetos.pt/pingo-doce | Current again (1–7 Dec); "Lojas grandes/pequenas" pages give regular prices. Next week's not out on Sunday | Works (6 Dec 2026) |
| folhetos.pt/continente | Highlights with regular prices; next week's leaflet (from Tuesday) not out on Sunday | Works (6 Dec 2026) |
| folhetos.pt/auchan, /intermarche | Current (3–9 Dec); Intermarché doesn't say which items need its card | Works (6 Dec 2026) |
| ocacapromocoes.pt/folheto-lidl-frescos-antevisao-promocoes-<dates>/ | Next week's Lidl fruit and veg (3–4 items), no regular prices | Works (new, 6 Dec 2026) |
| ocacapromocoes.pt/category/folhetos/ | Fetch failed | Blocked (6 Dec 2026) |
| ocacapromocoes.pt Pingo Doce next week | Only old-year posts on Sunday | Dead end on Sunday (6 Dec 2026) |
| folhetos.pt / ocacapromocoes.pt Mercadona | Opening hours and a Natal leaflet, no weekly deals | Dead end (6 Dec 2026) |
| folhetos.pt/lidl, /aldi antevisao pages (weekly and fim-de-semana) | Next week's leaflets out on Sunday, text for pages 1–6 | Works (13 Dec 2026) |
| folhetos.pt/continente | Weekly and weekend leaflets with prices and % off, no regular prices; next week's not out on Sunday | Works (13 Dec 2026) |
| folhetos.pt/pingo-doce | Stale again (10–16 Nov copy) | Dead end (13 Dec 2026) |
| folhetos.pt/auchan, /intermarche | Current (Wed–Tue); Super and Mini Intermarché pages differ | Works (13 Dec 2026) |
| ocacapromocoes.pt/category/folhetos/ | Fetch works again | Works (13 Dec 2026) |
| ocacapromocoes.pt Lidl and Auchan antevisao posts | 2–3 priced items each, some not on folhetos.pt | Works (13 Dec 2026) |
| ocacapromocoes.pt/folheto-intermarche-extra-… | Plant drinks and ready meals only | Dead end for fresh food (13 Dec 2026) |
| folhetos.pt/pingo-doce | Current again: Lojas Grandes 15–27 Dec with a few priced items; weekend leaflet 18–27 Dec text has only a voucher campaign | Works (20 Dec 2026) |
| folhetos.pt/continente | Christmas weekly leaflet Tue 15–Fri 25 Dec with regular prices on most highlights; weekend leaflet Fri–Mon (18–21 Dec) % off only; next not out on Sunday | Works (20 Dec 2026) |
| folhetos.pt/intermarche | Current (17–24 Dec); prices without card, card adds 15% extra; no regular prices | Works (20 Dec 2026) |
| ocacapromocoes.pt/folheto-lidl-frescos-… and -mercearia-… | 4 priced items each, posted Saturday; prices sometimes differ from folhetos.pt (turkey, couve) — leave out conflicting items | Works (20 Dec 2026) |
| ocacapromocoes.pt Auchan/Minipreço posts | Search returns last year's post with the same dates | Dead end (20 Dec 2026) |
| folhetos.pt/lidl antevisao 28 dez–3 jan (-7189) and fim-de-semana 2–3 jan (-7190) | Next week's Lidl out on Sunday; few food items, regular prices, Lidl Plus marked | Works (27 Dec 2026) |
| folhetos.pt/aldi/antevisao-folheto-aldi-celebra-o-ano-novo-promocoes-ate-3-janeiro-7186 | Aldi New Year week 28 Dec–3 Jan, seafood and fruit with regular prices | Works (new, 27 Dec 2026) |
| folhetos.pt/continente (-7191 weekly, -7193 Bom Dia) | Leaflet 26–31 Dec (Sat–Thu, holiday timing), same highlights in both, regular prices; card need not stated | Works (27 Dec 2026) |
| folhetos.pt/auchan (-7173 weekly 24–30 Dec, -7185 Especial Fim de Ano 26–31 Dec) | Few food items with regular prices | Works (27 Dec 2026) |
| folhetos.pt/intermarche Super/Mini/Contact 26–31 Dec, Especial Natal 10–31 Dec | Shrimp/clams/octopus/cod prices, no regular prices | Works (27 Dec 2026) |
| ocacapromocoes.pt/folheto-aldi-frescos-… and folheto-aldi-antevisao-promocoes-de-<dates>/ | 3 priced Aldi fruit/veg items, no regular prices, posted Wed/Fri before | Works (new, 27 Dec 2026) |
| folhetos.pt/pingo-doce, ocacapromocoes Pingo Doce | Nothing for 28 Dec+ on mainland on Sunday (only Açores 22 Dec–6 Jan); ocaca search returns 2020/2021/2024 posts with same dates | Dead end on Sunday (27 Dec 2026) |
| ocacapromocoes.pt/category/folhetos/ | Fetch permission timed out | Blocked (27 Dec 2026) |

Timing: Lidl Monday–Sunday; Continente weekly Tuesday–Monday; Pingo Doce
weekly plus weekend leaflets.

## Netherlands (NL)

| Source | What it gives | Status |
|---|---|---|
| folderz.nl/winkels/<store>-folders.html (AH: folderz.nl/winkels/deen/locaties; Lidl: folderz.nl/winkels/lidl/locaties/best; Dirk: folderz.nl/winkels/dirk/locaties/amsterdam) | Each store's current and next folder, with dates and links to /bekijk/aanbiedingen/<store>-folder-<id> | Works |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> | Every product and price in that folder, folder dates (regular prices mostly missing). Find IDs with WebSearch (allowed_domains folderz.nl, "folderz <store> folder week <n>"). Vomar and Ekoplaza folder links are on folderz.nl/winkels/<store>/locaties/<city> (vomar: amsterdam, ekoplaza: utrecht) | Works (all 10 chains, 15 Nov 2026) |
| supermarktscanner.nl/<store>-aanbiedingen (dirk, albert-heijn, plus, jumbo, hoogvliet, dekamarkt) | Current deals with regular price, % off and end date | Works for Dirk (mostly canned/dry goods); other chains are often stale (check "Laatste prijs update"); AH and Jumbo updated 15 Nov but list almost no fresh food (15 Nov 2026) |
| folderz.nl/winkels/<store>/folders-aanbiedingen | — | Blocked (robots) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Next week's folders for all 10 chains online by Sunday 22 Nov (incl. Wed–Tue chains); captions give names and prices but rarely pack size, regular price or multi-buy mechanism; many AH captions have no price | Works, partial detail (22 Nov 2026) |
| folderz.nl/winkels/ekoplaza/locaties/amstelveen | Ekoplaza folder links plus a few offers with pack size, % off and mechanism | Works (new, 22 Nov 2026) |
| folderz.nl/winkels/<store>/aanbiedingen | Pack size and regular price, but on Sunday only the ending week's offers, no dates | Partial (22 Nov 2026) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Next folders for 9 of 10 chains online by Sunday 29 Nov (not Ekoplaza); find IDs with "folderz <store> folder week <n>". Name and price only; regular price and pack size on 2–3 items per folder. Some captions are per-100g prices: check | Works, partial detail (29 Nov 2026) |
| folderz.nl/winkels/vomar/locaties/amsterdam | Vomar folder link, slug now vomar-voordeelmarkt-folder-<id> | Works (29 Nov 2026) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Next folders for all 10 chains online by Sunday 6 Dec, Ekoplaza included. Name and price only; regular prices just in the "Beste keuzes" box | Works, partial detail (6 Dec 2026) |
| folderz.nl/winkels/ekoplaza/locaties/amstelveen | Next weekly folder plus the holiday folder (28 Nov–24 Dec: eggs, tofu, dairy with prices) | Works (6 Dec 2026) |
| folderz.nl/winkels/ekoplaza/locaties/den-haag | Stale, folders up to week 45 only | Dead end (6 Dec 2026) |
| folderz.nl/winkels/hoogvliet/locaties/houten | Current and next Hoogvliet folder with dates | Works (new, 6 Dec 2026) |
| folderz.nl/winkels/vomar/locaties/ijmuiden | Vomar folder link with dates | Works (new, 6 Dec 2026) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Next folders for all 10 chains online by Sunday 13 Dec. Name and price only; many AH captions without price. Christmas weeks: Jumbo 14–20 (Mon–Sun), Plus 16–20, Hoogvliet and Ekoplaza 16–27 Dec | Works, partial detail (13 Dec 2026) |
| folderz.nl/winkels/hoogvliet/locaties/leiden | Current and next Hoogvliet folder links with dates | Works (new, 13 Dec 2026) |
| folderz.nl/winkels/hoogvliet/locaties/ede | Stale, folders up to week 49 | Dead end (13 Dec 2026) |
| folderz.nl/winkels/ekoplaza/locaties/eindhoven | All Ekoplaza folders with dates plus "Beste keuzes" with pack sizes | Works (new, 13 Dec 2026) |
| folderz.nl/winkels/albert-heijn/locaties/heino | AH folder links with dates; offers without prices | Works (new, links only, 13 Dec 2026) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Next folders for 9 chains online by Sunday 20 Dec. Christmas week 52: AH/Jumbo/Lidl/Aldi/Hoogvliet 21–27, Plus 21–26 (Mon–Sat), Dirk and Vomar 20–26, DekaMarkt 22–28 Dec. Name and price only | Works, partial detail (20 Dec 2026) |
| folderz.nl/bekijk/aanbiedingen/lidl-folder-<id> (week folder) | Image thumbnails only, no product text | Dead end for week 52 (20 Dec 2026) |
| folderz.nl/winkels/lidl/locaties/eindhoven (also /amsterdam) | Lidl folder links with dates plus 3 "Beste keuzes" per folder with pack size and price; only Lidl prices found | Works (new, 20 Dec 2026) |
| folderz.nl/winkels/albert-heijn/locaties/rotterdam | AH folder links with dates; use albert-heijn-folder-<id>, the "Teaser" folder has no offers | Works (new, links, 20 Dec 2026) |
| folderz.nl/winkels/hoogvliet/locaties/rotterdam, /plus/locaties/barneveld | Current and next folder links with dates | Works (new, 20 Dec 2026) |
| folderz.nl/winkels/ekoplaza/locaties/utrecht | All Ekoplaza folders with links and dates (incl. 16–27 Dec folder, found via WebSearch) | Works (20 Dec 2026) |
| folderz.nl/categorieen/supermarkt | Which chains start a new folder tomorrow, with end dates; no Ekoplaza | Partial (new, 20 Dec 2026) |
| folderz.nl/bekijk/aanbiedingen/<store>-folder-<id> on Sunday | Week 53 folders for 9 of 10 chains online by Sunday 27 Dec (all but Lidl text). New Year dates: AH 28–31 Dec (plus AH Voordeelshop 1–3 Jan, non-food only); Jumbo, Lidl, Aldi 28 Dec–3 Jan (Jumbo Mon–Sun this week); Plus 27–31 Dec; Dirk 27 Dec–1 Jan and 2–5 Jan; Vomar 27 Dec–2 Jan; DekaMarkt 29 Dec–4 Jan; Hoogvliet and Ekoplaza 28 Dec–5 Jan. Name and price only; no food regular prices | Works, partial detail (27 Dec 2026) |
| folderz.nl/bekijk/aanbiedingen/lidl-folder-3978990 (week 53) and -3978991 (Weekenddeals) | Image thumbnails only, no product text | Dead end (27 Dec 2026) |
| lidl.nl/c/store/aanbiedingen/a10008785 | Only navigation and week 52 teasers, no products | Dead end (27 Dec 2026) |
| folderz.nl/winkels/dirk/locaties/hoofddorp | Current and next Dirk folder links with dates | Works (new, 27 Dec 2026) |
| folderz.nl/winkels/albert-heijn/locaties/delft | All AH folder links with dates (week, Voordeelshop, Kerstgids) | Works (new, links, 27 Dec 2026) |
| folderz.nl/winkels/hoogvliet/locaties/rotterdam, /plus/locaties/barneveld, /ekoplaza/locaties/utrecht | Typed by hand: WebFetch permission request timed out. Reach them through a WebSearch result instead (rotterdam worked that way) | Blocked when typed (27 Dec 2026) |

Store slugs: albert-heijn, jumbo, lidl, aldi, plus, dirk, vomar, hoogvliet, dekamarkt, ekoplaza.
Timing: Albert Heijn, Lidl and Aldi run Monday–Sunday and next week's folder is
online by Saturday. Vomar runs Sunday–Saturday; DekaMarkt Tuesday–Monday; Ekoplaza
Wednesday–Tuesday and its next folder isn't online by Sunday (29 Nov 2026). Plus, Jumbo, Dirk, Hoogvliet and DekaMarkt run
Wednesday–Tuesday (week 50 of 2026: DekaMarkt Tue 8–Mon 14 Dec, Jumbo Wed 9–Sun 13 Dec); Plus is out by Saturday, Jumbo and Dirk often only on Sunday or
Monday. On a Sunday run, take this week's Wednesday folder for those chains if the
next one isn't out: its deals still cover Monday and Tuesday.
Albert Heijn Bonus prices need the AH Bonuskaart, so set "card" on every AH deal.
Skip AH "Mijn Bonus Box" offers: they are personal.

## Mexico (MX)

| Source | What it gives | Status |
|---|---|---|
| cazaofertas.com.mx (search "Martes de Frescura Walmart", "Martes y Miércoles del Campo Soriana", "Martimiércoles Chedraui", "Miércoles de Plaza La Comer") | Full fruit and vegetable price lists for each chain's produce days | Works (but the 24 Nov 2026 article pages returned a server error on fetch; fall back to ejecentral.com.mx) |
| cazaofertas.com.mx (folletos, e.g. Soriana weekend leaflet) | Weekend leaflet prices | Works |
| cazaofertas.com.mx, cronica.com.mx, milenio.com (search "Alsuper martes y miércoles de frutas y verduras" + the date) | News write-ups of Alsuper's produce prices, when there are any | Not tested yet: try first for Alsuper |
| ofertomat.mx/alsuper/ and kimbino.mx/alsuper/ | Alsuper leaflet dates and product names; prices are only in the page images | Partial (dates only, 14 Nov). Never take a price you can't read |
| rappi.com.mx Alsuper stores | Delivery prices with % off, no dates | Dead end (app prices, not leaflet deals) |
| razon.com.mx (search "Martes de frescura Walmart" / "Martimiércoles de Chedraui" + the date) | Item-by-item Walmart and Chedraui produce-day prices, published Monday evening | Works (new, 17 Nov 2026) |
| ruptura360.mx | Walmart/Chedraui produce-day write-ups | Partial: mixes in "projected" prices, use only to cross-check (17 Nov 2026) |
| informabtl.com "Lista completa de descuentos" articles | Prices published Sunday that the articles call estimates | Dead end: estimated prices, never use (16 Nov 2026) |
| cazaofertas.com.mx "Bodega Aurrera Tianguis de frutas y verduras Precio Bodega al <date>" | Bodega Aurrera fruit, veg, meat and fish prices in the page text (no regular prices), weekly Friday–Thursday; a second block is priced for Insurgentes CDMX only | Partial: worked 23 Nov 2026; the "al 3 de diciembre" and "al 10 de diciembre 2026" pages failed on fetch (7 Dec 2026), as did the Soriana weekend leaflet page; use news.jointly.mx instead. The "al 17 de diciembre 2026" page worked again (14 Dec 2026) |
| cazaofertas.com.mx folletos for HEB weekly, La Comer Navifans, Sam's Club cuponera, Soriana Híper weekly | Dates only; food prices are only in the leaflet images | Partial (dates only, 23 Nov 2026) |
| soriana.com/martes-y-miercoles-del-campo.html, chedraui.com.mx/promociones/frutas-y-verduras | Chain promo pages | Blocked: fetch returns a client error (30 Nov 2026) |
| ejecentral.com.mx (search "Martes y Miércoles del Campo Soriana" / "Martimiércoles Chedraui" / "Martes de Frescura Walmart" + the date) | Full Soriana list with "antes" prices; Chedraui and Walmart lists without regular prices, published Monday ~12:00–14:00 CDMX. Chedraui/Walmart pages had some garbled units and duplicate items: skip those | Works (new, 24 Nov 2026) |
| ambito.com/mexico (search "Las ofertas del Martes de Frescura" / "Martes y Miércoles del Campo") | First 5–6 items only, rest behind a paywall | Partial (24 Nov 2026) |
| informador.mx "Frescura en Walmart: Ofertas del …" | Weekly Walmart Frescura list with prices, no regular prices; AI-written with inconsistent dates | Partial: cross-check only (23 Nov 2026) |
| news.jointly.mx (search "Bodega Aurrera hoy <date>") | Bodega Aurrera weekly fruit, veg, meat and fish prices (online store) with "antes" prices for many items, Friday–Thursday | Works (new, 7 Dec 2026) |
| heraldodemexico.com.mx Soriana/Chedraui leaflet and "% de descuento" articles | — | Blocked: fetch returns a client error (7 Dec 2026) |

Timing: produce promotions run only on Tuesday and/or Wednesday and are posted
the day before (Monday evening; on a holiday Monday cazaofertas was still
empty at noon and only partial at 21:00), so a Sunday pull finds last week's. At 12:45 Mexico City time on Monday 23 Nov 2026 search didn't find any of the
Tuesday/Wednesday lists yet, though ejecentral had posted them at 12:00–14:00,
so run after about 15:00 Mexico City time. No La Comer Miércoles de Plaza list was found by 20:00. On 30 Nov 2026 ejecentral had the Walmart list at 14:20, and its Chedraui (16:16) and Soriana (16:30) lists, without regular prices, were found by search only around 20:30 (cazaofertas also had all three by then). On 7 Dec 2026 at 12:45 only ejecentral's Walmart list (no regular prices) was out; its Soriana list (posted 13:09) and Chedraui list were found by search by 21:00, still without regular prices, and cazaofertas pages failed on fetch. On 14 Dec 2026 at 12:45 none of this week's Walmart, Soriana, Chedraui or La Comer lists were out yet (search only found last week's), so the run published Bodega Aurrera alone and came back in the evening. At 21:15 ejecentral had Walmart (15:03, a few "antes" prices, meat and fish), Soriana (15:23, only one "antes" price) and Chedraui (15:53) lists; cazaofertas had only 2–3 items per chain, and its Chedraui and Soriana avocado prices didn't match ejecentral's, so those items were left out. La Comer: only informabtl (estimates), so none. On 21 Dec 2026 at 13:45 Mexico City time (Christmas week) search still found no Walmart, Soriana, Chedraui, La Comer or Alsuper list for 22–23 Dec, only informabtl estimates; cazaofertas' Bodega Aurrera "al 24 de diciembre 2026" page worked. By 20:30 the same evening ejecentral had Walmart (22 Dec only, no regular prices), Soriana (22–23 Dec, many "antes" prices) and Chedraui (22–23 Dec, no regular prices); cazaofertas and cronica had them too. Still no La Comer list. On 28 Dec 2026 (New Year week) ejecentral had all three lists early: Soriana (08:36, 29–30 Dec, no "antes" prices), Chedraui (08:53, 29–30 Dec, no regular prices) and Walmart (10:32, 29 Dec only, no regular prices; some meat items without units, skipped), all found by search at 12:45 Mexico City time; cazaofertas' Bodega Aurrera "al 31 de diciembre 2026" page (25–31 Dec) worked. La Comer: cronica.com.mx and ambito.com publish "Miércoles de Plaza La Comer y Fresko" price lists, but only on the Wednesday itself, too late for a Monday run (28 Dec 2026). Since Aug 2026 Walmart is moving from
Martes de Frescura to "Frescura todos los días" (merca20, 4 Aug 2026); write-ups
now present it as a 7-day Tuesday–Monday list. Prices are per kg or per
piece; the deal's dates are those two days. Soriana deals marked "con puntos
Soriana Ya" need that card.
Alsuper (Chihuahua, Coahuila, Durango, Zacatecas) publishes two leaflets a week:
Friday–Monday and Tuesday–Thursday, the second one only on Tuesday morning, so a
Monday pull can only use the Friday–Monday one (valid on Monday). No loyalty card
found for Alsuper.

## United Kingdom (UK)

| Source | What it gives | Status |
|---|---|---|
| tesco.com/groceries/en-GB/shop/fresh-food/… category pages and /buylists/… | Clubcard Prices with regular price and "Offer valid … until …" dates | Works. Needs the Tesco Clubcard |
| tesco.com/groceries/en-GB/buylists/meat-fish-poultry/save-25-percent and /buylists/clubcard-prices/top-picks | More Clubcard Prices on meat and fish, with regular price and validity dates | Works (new, 15 Nov 2026) |
| sainsburys.co.uk … /fruit-vegetables-special-offers | Nectar Prices with the price without Nectar | Works (no dates). Needs Nectar. Link too long for WebFetch on 15 Nov 2026 |
| sainsburys.co.uk/groceries/browse/meat-and-fish/meat-and-fish-essentials/c:1020377/offer | Nectar Prices on meat and fish with regular price, no dates | Works (no dates, 15 Nov 2026) |
| corporate.sainsburys.co.uk press releases | Weekend Nectar Price events with dates | Works for dates |
| aldi.co.uk/super-6 | The six fruit and veg offers with regular price | Works (no dates; Super 6 changes every two weeks on Thursday) |
| leaflets.aldi.co.uk | Leaflet text with Super 6 dates | Works for dates |
| aldi.co.uk/leaflet/uk_week<n> (linked from aldi.co.uk/specialbuys/leaflet) | Weekly leaflet | Fetch not permitted (15 Nov 2026) |
| aldi.co.uk/super-weekly-offers | Pies and Christmas items, no dates | Dead end (15 Nov 2026) |
| lidl.co.uk Pick of the Week | Dates only; products are in the Lidl Plus app | Dead end |
| groceries.morrisons.com/promotions/fresh-foods/176739 | Dairy and deli meat offers, no dates or More Card labels, no fresh produce | Partial (no dates, 15 Nov 2026) |
| asda.com/groceries/price-drop/… | — | Fetch failed (15 Nov 2026) |
| tesco.com/groceries/en-GB/buylists/fresh-fruit-and-vegetables/top-offers, /buylists/seasonal-fruit-and-vegetables/fresh-5 and /seasonal-fruit | Clubcard Prices on fruit and veg with regular price and dates | Works (new, 22 Nov 2026) |
| tesco.com/shop/en-GB/buylists/clubcard-prices/fresh/* subpages | All repeat the same ~11 meat/fish items; meat-and-fish/top-offers, fridge-fillers and bakery copies were stale | Partial (22 Nov 2026) |
| waitrose.com/ecom/shop/browse/offers/fresh_and_chilled_offers, iceland.co.uk/offers/fresh-offers, groceries.morrisons.com/promotions | Offer and was prices but no dates | Partial (no dates, 22 Nov 2026) |
| leaflets.aldi.co.uk, groceries.aldi.co.uk/en-GB/Super-6, aldipresscentre.co.uk | No 2026 Super 6 dates found (press centre only had the Festive Super Six) | Dead end for dates (22 Nov 2026) |
| marksandspencer.com/c/sparks/sparks-prices | Stale copy (June–July) | Dead end (22 Nov 2026) |
| coop.co.uk/products/deals/member-prices | Bot-check page | Blocked (22 Nov 2026) |
| lidl.co.uk/c/food-offers/… | Banners only | Dead end (22 Nov 2026) |
| tesco.com/groceries/en-GB/buylists/meat-poultry/top-offers | Clubcard Prices on chicken, haddock, salmon with regular price and dates | Works (new, 29 Nov 2026) |
| tesco.com/shop/en-GB/buylists/clubcard-prices/frozen, /food-cupboard | — | Fetch refused (29 Nov 2026) |
| tesco.com/shop/en-GB/buylists/power-to-lower/top-picks | Old offers, no fresh food | Dead end (29 Nov 2026) |
| groceries.morrisons.com/offers/<name>/<id> | "Offer ends" dates and More Card prices, but all fresh-food ones were expired | Partial (29 Nov 2026) |
| waitrose.com …/offers/highlights/my-waitrose/fresh_and_chilled_offers | "No products in this offer" | Dead end (29 Nov 2026) |
| asda.com/groceries/event/fab-5-offers | — | Fetch failed (29 Nov 2026) |
| leaflets.aldi.co.uk/view/<id> | robots.txt unreadable, not fetched | Blocked (29 Nov 2026) |
| tesco.com/shop/en-GB/buylists/best-of-british/british-fruit-and-veg, /british-eggs-and-dairy/british-eggs | Clubcard Prices on veg and eggs with regular price and dates | Works (new, 6 Dec 2026) |
| tesco.com/groceries/en-GB/buylists/best-of-british/british-fish-meat-and-poultry, …/british-poultry | Clubcard Prices on chicken, steaks, beef joint with regular price and dates | Works (new, 6 Dec 2026) |
| tesco.com/shop/en-GB/buylists/meat-and-fish/top-offers?page=1&count=48 | ~18 current Clubcard offers (steaks, haddock, prawns) with dates | Works (new, 6 Dec 2026) |
| tesco.com/groceries/en-GB/buylists/clubcard-prices/top-picks | Page 1 works; page-2 link refused (reach later pages via search results carrying ?icid=…) | Partial (6 Dec 2026) |
| tesco.com/shop/en-GB/buylists/meat-fish-poultry/save-25-percent, /seasonal-fruit-and-vegetables/top-picks, /groceries/en-GB/shop/fresh-food/milk-butter-and-eggs/all | Old stored copies (Sept 2026), expired offers | Dead end (6 Dec 2026) |
| aldi.co.uk/super-6, aldi.co.uk/c/groceries/super-6 | Current six with was prices, still no dates anywhere | Works (no dates, 6 Dec 2026) |
| sainsburys.co.uk/gol-ui/offers/top-picks | Needs JavaScript, nothing loaded | Dead end (6 Dec 2026) |
| groceries.morrisons.com/categories/meat-fish/the-best-meat-fish-poultry/179548 | Multibuys and was prices, no end dates | Partial (no dates, 6 Dec 2026) |
| asda.com/groceries/price-locked/… | — | Fetch failed (6 Dec 2026) |
| coop.co.uk/products/deals/meat-fish-and-poultry | Bot-check page | Blocked (6 Dec 2026) |
| tesco.com buylists: meat-poultry/top-offers, meat-and-fish/top-offers?page=1&count=48, british-poultry, clubcard-prices/fresh, fruit-and-veg top-offers, fresh-5, seasonal-fruit, british-eggs | Clubcard Prices with regular price and dates | Works (13 Dec 2026) |
| groceries.morrisons.com/offers/buy-3-for-10/1010953636 | ~100 meat and fish items in "Buy 3 for £10" with single prices and "Order by" end date. First dated Morrisons source | Works (new, 13 Dec 2026) |
| groceries.morrisons.com/offers/…-more-card-price/… | More Card offers all expired | Dead end (13 Dec 2026) |
| corporate.sainsburys.co.uk press releases (WebSearch allowed_domains) | Festive Nectar veg prices, regular prices, pack sizes and dates | Works (13 Dec 2026) |
| thegrocer.co.uk news, britbrief.co.uk/business/retail/ articles | Dated Christmas veg prices for Aldi, Asda, Lidl, Tesco (britbrief has was prices) | Works (new, 13 Dec 2026) |
| shopappy.com/retail/supermarkets-grocers/christmas-veg-7p-lidl-aldi-asda-dates | Secondary summary of chains' festive veg dates; cross-check | Partial (new, 13 Dec 2026) |
| aldipresscentre.co.uk festive Super Six page, hotukdeals.com, morrisons-corporate.com | No 2026 dates or prices | Dead end (13 Dec 2026) |
| tesco.com/shop/en-GB/buylists/christmas-top-picks/festive-veg | Festive veg at 8p with Clubcard, regular prices and dates | Works (new, 20 Dec 2026) |
| tesco.com/shop/en-GB/buylists/seasonal-fruit-and-vegetables/seasonal-fruit | Clubcard Prices on fruit with regular price and dates | Works (20 Dec 2026) |
| morrisons-corporate.com/media-centre/corporate-news/ (festive veg release) | 1p More Card veg with regular prices, pack sizes and dates | Works (new, 20 Dec 2026) |
| corporate.asda.com/newsroom (Christmas veg release) | Pack sizes, was prices and dates for Asda festive veg | Works (new, 20 Dec 2026) |
| aldipresscentre.co.uk 1p veg release | Start date and pack sizes, no end dates or regular prices | Partial (20 Dec 2026) |
| lidl.co.uk/c/christmas/s10031266 | Dates of the veg price-match (18–24 Dec), no prices | Partial (new, 20 Dec 2026) |
| britbrief.co.uk/business/retail/ articles | Articles disagree on Lidl, Aldi and Tesco veg prices (1p/5p/7p/8p); check against a retailer page | Partial (20 Dec 2026) |
| groceries.morrisons.com/categories/events-inspiration-ways-to-save/more-ways-to-save/any-3-for-10-meat-fish/192206 | ~50 meat and fish items in "Buy 3 for £10" with single prices, no end date anywhere | Partial (no dates, 20 Dec 2026) |
| asda.com/groceries/christmas/… vegetables-potatoes, tescoplc.com Christmas release | No products / headline only | Dead end (20 Dec 2026) |
| tesco.com/groceries/en-GB/buylists/seasonal-fruit-and-vegetables/seasonal-salad-and-vegetables | 8 current Clubcard veg offers (8p parsnips/swede after Christmas, leeks, cauliflower, peppers) with regular price and dates | Works (new, 27 Dec 2026) |
| tesco.com buylists: meat-and-fish/top-offers?page=1&count=48, british-poultry, clubcard-prices/fresh/fruit-and-vegetables (actually shows meat joints), fruit-and-veg top-offers, fresh-5, seasonal-fruit, british-fruit-and-veg, christmas-top-picks/festive-veg | Clubcard Prices with regular price and dates, current | Works (27 Dec 2026) |
| tesco.com/shop/en-GB/buylists/clubcard-prices/top-picks | Stored copy from Oct 2026, expired offers | Dead end (27 Dec 2026) |
| groceries.morrisons.com/offers/buy-3-for-10/1010953636 | Stored copy (14 Oct) of Buy 3 for £10 meat/fish, "Order by 13/04/2027" | Partial (stale copy, prices unconfirmed for this week, 27 Dec 2026) |
| groceries.morrisons.com/offers/buy-3-for-10/1011294380 | Same Buy 3 for £10 list, order by 27/12/2026 | Expired before target week (27 Dec 2026) |
| groceries.morrisons.com/offers/…-more-card-price/EE-… pages | One product each; fresh ones expired (carrots 24 Dec, prawns Nov) | Dead end (27 Dec 2026) |
| groceries.morrisons.com/promotions/…/christmas/194594 | Salmon side £10 (was £19), joints; no end dates | Partial (no dates, 27 Dec 2026) |
| aldi.co.uk/c/groceries/super-6 | Still shows Festive Super 6 (1p/5p), no dates; festive offer ran 19–24 Dec | Dead end for target week (27 Dec 2026) |
| corporate.sainsburys.co.uk January page | Jan 2026 half-price Nectar fruit/veg, no prices; nothing for Jan 2027 yet | Dead end (check again early Jan, 27 Dec 2026) |
| corporate.asda.com/newsroom/press-releases | "Loading…" only, no list | Dead end (27 Dec 2026) |

In Christmas week, retailer press releases and trade-press articles were the only dated source for Aldi, Asda, Lidl and Sainsbury's.

Most UK deals are loyalty-card prices, so set "card" on every one.
