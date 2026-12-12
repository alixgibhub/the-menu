// The dishes The Menu cooks from. Every planned meal is one of these, adapted to
// the week's deals, so menus are recognisable home cooking rather than random
// combinations of discounted ingredients. Shared by the app and the server.
//
// Each country's list is the everyday classics of its home cooking, chosen with
// that country's standard family cookbooks in mind; the shared lists are healthy,
// cheap weeknight dishes cooked everywhere. Descriptions and methods are always
// written fresh by the chef, never copied from a book.
//
// Fields
//   id      unique, never change it (favourites are stored by id)
//   name    how the dish is called on the menu (no commas)
//   style   the label shown under the meal, e.g. "Classic Belgian"
//   meals   B breakfast, L lunch, D dinner
//   min     total cooking time in minutes
//   kind    vegan | veg (vegetarian) | fish | meat
//   main    the ingredients that define the dish (the chef matches them to deals)
//   pork    true if the classic version has pork, ham, bacon or pork sausage
//   season  "cold" (October–March) or "warm" (April–September); leave out for all year
//   batch   true if it keeps well and covers several meals

export const SHARED = [
  { id: "x-dal", name: "Red lentil dal with spinach", style: "Weeknight Indian", meals: "LD", min: 35, kind: "vegan", main: "red lentils, spinach, onion, garlic, ginger, tomatoes", batch: true },
  { id: "x-chana", name: "Chana masala with rice", style: "Weeknight Indian", meals: "LD", min: 40, kind: "vegan", main: "chickpeas, tomatoes, onion, ginger, rice", batch: true },
  { id: "x-aloo-gobi", name: "Cauliflower and potato curry (aloo gobi)", style: "Weeknight Indian", meals: "LD", min: 40, kind: "vegan", main: "cauliflower, potatoes, onion, tomatoes, peas", batch: true },
  { id: "x-chicken-curry", name: "Simple chicken curry with rice", style: "Weeknight Indian", meals: "LD", min: 45, kind: "meat", main: "chicken thighs, onion, tomatoes, yoghurt, rice", batch: true },
  { id: "x-fried-rice", name: "Egg fried rice with vegetables", style: "Weeknight Asian", meals: "LD", min: 20, kind: "veg", main: "rice, eggs, peas, carrots, spring onions" },
  { id: "x-chicken-stirfry", name: "Chicken and vegetable stir-fry with noodles", style: "Weeknight Asian", meals: "LD", min: 25, kind: "meat", main: "chicken breast, noodles, peppers, broccoli, carrots" },
  { id: "x-tofu-stirfry", name: "Tofu and broccoli stir-fry with rice", style: "Weeknight Asian", meals: "LD", min: 25, kind: "vegan", main: "tofu, broccoli, rice, garlic, ginger" },
  { id: "x-green-curry", name: "Thai green curry", style: "Weeknight Asian", meals: "LD", min: 30, kind: "meat", main: "chicken, coconut milk, green beans, courgette, rice" },
  { id: "x-salmon-teriyaki", name: "Teriyaki salmon with rice and greens", style: "Weeknight Asian", meals: "D", min: 25, kind: "fish", main: "salmon, rice, pak choi or broccoli" },
  { id: "x-miso-noodles", name: "Miso noodle soup with tofu and greens", style: "Weeknight Asian", meals: "LD", min: 20, kind: "vegan", main: "noodles, tofu, spinach or pak choi, mushrooms" },
  { id: "x-minestrone", name: "Minestrone", style: "Classic Italian", meals: "LD", min: 50, kind: "vegan", main: "beans, small pasta, carrots, celery, courgette, tomatoes", batch: true },
  { id: "x-pasta-fagioli", name: "Pasta e fagioli", style: "Classic Italian", meals: "LD", min: 40, kind: "vegan", main: "borlotti or cannellini beans, small pasta, tomatoes, rosemary", batch: true },
  { id: "x-pomodoro", name: "Spaghetti al pomodoro", style: "Classic Italian", meals: "LD", min: 25, kind: "veg", main: "spaghetti, tomatoes, basil, parmesan" },
  { id: "x-aglio-broccoli", name: "Spaghetti with broccoli and chilli", style: "Classic Italian", meals: "LD", min: 20, kind: "vegan", main: "spaghetti, broccoli, garlic, chilli" },
  { id: "x-pesto-beans", name: "Pesto pasta with potatoes and green beans", style: "Classic Italian", meals: "LD", min: 25, kind: "veg", main: "trofie or penne, potatoes, green beans, pesto", season: "warm" },
  { id: "x-bolognese", name: "Ragù alla bolognese with tagliatelle", style: "Classic Italian", meals: "LD", min: 90, kind: "meat", main: "minced beef, carrots, celery, onion, tomatoes, tagliatelle", batch: true },
  { id: "x-lasagne", name: "Lasagne", style: "Classic Italian", meals: "LD", min: 90, kind: "meat", main: "minced beef, tomatoes, lasagne sheets, milk, cheese", batch: true },
  { id: "x-veg-lasagne", name: "Spinach and ricotta lasagne", style: "Classic Italian", meals: "LD", min: 75, kind: "veg", main: "spinach, ricotta, tomatoes, lasagne sheets, mozzarella", batch: true },
  { id: "x-mushroom-risotto", name: "Mushroom risotto", style: "Classic Italian", meals: "LD", min: 40, kind: "veg", main: "risotto rice, mushrooms, onion, parmesan", season: "cold" },
  { id: "x-pea-risotto", name: "Pea and lemon risotto", style: "Classic Italian", meals: "LD", min: 35, kind: "veg", main: "risotto rice, peas, lemon, parmesan", season: "warm" },
  { id: "x-frittata", name: "Vegetable frittata with salad", style: "Weeknight classic", meals: "BLD", min: 25, kind: "veg", main: "eggs, potatoes or courgette, onion, cheese" },
  { id: "x-shakshuka", name: "Shakshuka with bread", style: "Weeknight Middle Eastern", meals: "BLD", min: 30, kind: "veg", main: "eggs, tomatoes, peppers, onion, cumin" },
  { id: "x-lentil-soup", name: "Red lentil soup with lemon (mercimek)", style: "Weeknight Middle Eastern", meals: "LD", min: 35, kind: "vegan", main: "red lentils, carrots, onion, lemon", batch: true },
  { id: "x-hummus-wraps", name: "Hummus wraps with roasted vegetables", style: "Weeknight Middle Eastern", meals: "L", min: 30, kind: "vegan", main: "wraps, hummus, peppers, courgette, red onion" },
  { id: "x-couscous-salad", name: "Couscous salad with roasted vegetables and feta", style: "Weeknight Mediterranean", meals: "L", min: 30, kind: "veg", main: "couscous, peppers, courgette, feta, herbs", season: "warm" },
  { id: "x-greek-salad", name: "Greek salad with pitta", style: "Weeknight Mediterranean", meals: "L", min: 15, kind: "veg", main: "tomatoes, cucumber, feta, olives, pitta", season: "warm" },
  { id: "x-chili-sin", name: "Bean chili with rice", style: "Weeknight classic", meals: "LD", min: 50, kind: "vegan", main: "kidney and black beans, peppers, tomatoes, rice", batch: true },
  { id: "x-chili", name: "Chili con carne with rice", style: "Weeknight classic", meals: "LD", min: 60, kind: "meat", main: "minced beef, kidney beans, peppers, tomatoes, rice", batch: true },
  { id: "x-traybake", name: "Chicken and vegetable traybake", style: "Weeknight classic", meals: "D", min: 50, kind: "meat", main: "chicken thighs, potatoes, carrots, red onion" },
  { id: "x-baked-salmon", name: "Oven-baked salmon with potatoes and greens", style: "Weeknight classic", meals: "D", min: 30, kind: "fish", main: "salmon, potatoes, green beans or broccoli, lemon" },
  { id: "x-white-fish", name: "Baked white fish with tomatoes and olives", style: "Weeknight Mediterranean", meals: "D", min: 30, kind: "fish", main: "cod or pollock, tomatoes, olives, potatoes" },
  { id: "x-tuna-pasta", name: "Tuna pasta salad", style: "Weeknight classic", meals: "L", min: 20, kind: "fish", main: "pasta, tuna, sweetcorn, peppers, cucumber" },
  { id: "x-sweet-potato", name: "Baked sweet potatoes with black beans", style: "Weeknight classic", meals: "LD", min: 50, kind: "vegan", main: "sweet potatoes, black beans, sweetcorn, yoghurt or avocado" },
  { id: "x-veg-soup", name: "Blended vegetable soup with bread", style: "Weeknight classic", meals: "L", min: 35, kind: "vegan", main: "seasonal vegetables, potatoes, onion", batch: true },
  { id: "x-pumpkin-soup", name: "Pumpkin soup", style: "Weeknight classic", meals: "LD", min: 40, kind: "vegan", main: "pumpkin or butternut, onion, carrots", season: "cold", batch: true },
  { id: "x-omelette", name: "Herb omelette with salad", style: "Weeknight classic", meals: "BLD", min: 10, kind: "veg", main: "eggs, herbs, salad" },
];

export const BREAKFASTS = [
  { id: "b-porridge", name: "Porridge with fruit", style: "Breakfast", meals: "B", min: 10, kind: "veg", main: "oats, milk, apple or banana" },
  { id: "b-overnight-oats", name: "Overnight oats with yoghurt and fruit", style: "Breakfast", meals: "B", min: 5, kind: "veg", main: "oats, yoghurt, fruit" },
  { id: "b-yoghurt", name: "Yoghurt with fruit and granola", style: "Breakfast", meals: "B", min: 5, kind: "veg", main: "yoghurt, fruit, granola" },
  { id: "b-muesli", name: "Muesli with milk and grated apple", style: "Breakfast", meals: "B", min: 5, kind: "veg", main: "muesli, milk, apple" },
  { id: "b-eggs-toast", name: "Eggs on wholemeal toast", style: "Breakfast", meals: "BL", min: 10, kind: "veg", main: "eggs, wholemeal bread" },
  { id: "b-scrambled-spinach", name: "Scrambled eggs with spinach", style: "Breakfast", meals: "B", min: 10, kind: "veg", main: "eggs, spinach, bread" },
  { id: "b-banana-pancakes", name: "Banana and oat pancakes", style: "Breakfast", meals: "B", min: 20, kind: "veg", main: "oats, bananas, eggs" },
  { id: "b-smoothie", name: "Fruit smoothie with oats", style: "Breakfast", meals: "B", min: 5, kind: "veg", main: "frozen fruit, banana, yoghurt or milk, oats" },
  { id: "b-bread-cheese", name: "Wholemeal bread with cheese and tomato", style: "Breakfast", meals: "BL", min: 5, kind: "veg", main: "wholemeal bread, cheese, tomatoes" },
  { id: "b-peanut-toast", name: "Peanut butter and banana toast", style: "Breakfast", meals: "B", min: 5, kind: "vegan", main: "wholemeal bread, peanut butter, banana" },
  { id: "b-soy-yoghurt", name: "Soy yoghurt with fruit and seeds", style: "Breakfast", meals: "B", min: 5, kind: "vegan", main: "soy yoghurt, fruit, seeds" },
  { id: "b-oat-milk-porridge", name: "Oat-milk porridge with berries", style: "Breakfast", meals: "B", min: 10, kind: "vegan", main: "oats, oat milk, berries" },
];

export const BY_COUNTRY = {
  BE: [
    { id: "be-stoofvlees", name: "Flemish beef and beer stew (stoofvlees)", style: "Classic Belgian", meals: "LD", min: 150, kind: "meat", main: "stewing beef, onions, brown beer, bread, mustard", season: "cold", batch: true },
    { id: "be-waterzooi", name: "Chicken waterzooi", style: "Classic Belgian", meals: "LD", min: 60, kind: "meat", main: "chicken, leeks, carrots, celery, potatoes, cream", season: "cold", batch: true },
    { id: "be-vis-waterzooi", name: "Fish waterzooi", style: "Classic Belgian", meals: "D", min: 45, kind: "fish", main: "white fish, leeks, carrots, potatoes, cream", season: "cold" },
    { id: "be-vol-au-vent", name: "Vol-au-vent (chicken and mushroom ragout)", style: "Classic Belgian", meals: "LD", min: 60, kind: "meat", main: "chicken, mushrooms, small meatballs, puff pastry cases or potatoes", batch: true },
    { id: "be-stoemp", name: "Carrot stoemp with sausages", style: "Classic Belgian", meals: "D", min: 40, kind: "meat", main: "potatoes, carrots, onion, sausages", pork: true, season: "cold" },
    { id: "be-spinach-stoemp", name: "Spinach stoemp with a fried egg", style: "Classic Belgian", meals: "LD", min: 30, kind: "veg", main: "potatoes, spinach, eggs" },
    { id: "be-witloof-ham", name: "Chicory and ham gratin (witloof in de oven)", style: "Classic Belgian", meals: "D", min: 50, kind: "meat", main: "chicory, ham, cheese sauce, potatoes", pork: true, season: "cold" },
    { id: "be-balletjes", name: "Meatballs in tomato sauce with fries or mash", style: "Classic Belgian", meals: "LD", min: 45, kind: "meat", main: "minced pork and beef, tomatoes, potatoes", pork: true, batch: true },
    { id: "be-boulets", name: "Liège meatballs (boulets à la liégeoise)", style: "Classic Belgian", meals: "LD", min: 60, kind: "meat", main: "minced pork and beef, onions, syrup de Liège, potatoes", pork: true, batch: true },
    { id: "be-mussels", name: "Mussels with celery and onion", style: "Classic Belgian", meals: "D", min: 30, kind: "fish", main: "mussels, celery, onion, bread or fries", season: "cold" },
    { id: "be-vispannetje", name: "Fish gratin with leeks and mash (vispannetje)", style: "Classic Belgian", meals: "D", min: 45, kind: "fish", main: "white fish, prawns, leeks, potatoes" },
    { id: "be-leek-soup", name: "Leek and potato soup (preisoep)", style: "Classic Belgian", meals: "LD", min: 35, kind: "veg", main: "leeks, potatoes, onion", batch: true },
    { id: "be-tomato-soup", name: "Tomato soup with little meatballs", style: "Classic Belgian", meals: "L", min: 45, kind: "meat", main: "tomatoes, minced pork, carrots, celery", pork: true, batch: true },
    { id: "be-veg-soup", name: "Vegetable soup (groentensoep)", style: "Classic Belgian", meals: "L", min: 40, kind: "vegan", main: "carrots, celeriac, leeks, potatoes", batch: true },
    { id: "be-hutsepot", name: "Hutsepot (winter vegetable hotpot)", style: "Classic Belgian", meals: "D", min: 120, kind: "meat", main: "carrots, swede, cabbage, potatoes, sausage, pork belly", pork: true, season: "cold", batch: true },
    { id: "be-konijn", name: "Rabbit with prunes and beer", style: "Classic Belgian", meals: "D", min: 120, kind: "meat", main: "rabbit, prunes, brown beer, onions", season: "cold", batch: true },
    { id: "be-kip-appelmoes", name: "Roast chicken with apple sauce and potatoes", style: "Classic Belgian", meals: "D", min: 60, kind: "meat", main: "chicken, apples, potatoes" },
    { id: "be-spaghetti", name: "Belgian spaghetti bolognaise", style: "Classic Belgian", meals: "LD", min: 50, kind: "meat", main: "minced beef, tomatoes, carrots, celery, spaghetti, cheese", batch: true },
    { id: "be-boerenomelet", name: "Farmer's omelette (boerenomelet)", style: "Classic Belgian", meals: "BLD", min: 20, kind: "veg", main: "eggs, potatoes, onion, peppers" },
    { id: "be-witloof-salade", name: "Chicory salad with apple and walnuts", style: "Classic Belgian", meals: "L", min: 15, kind: "veg", main: "chicory, apple, walnuts, cheese", season: "cold" },
    { id: "be-asperges", name: "Flemish-style asparagus with egg and parsley", style: "Classic Belgian", meals: "LD", min: 30, kind: "veg", main: "white asparagus, eggs, butter, parsley, potatoes", season: "warm" },
    { id: "be-tomaat-garnaal", name: "Tomatoes stuffed with grey shrimp", style: "Classic Belgian", meals: "L", min: 20, kind: "fish", main: "tomatoes, grey shrimp, mayonnaise, lettuce", season: "warm" },
    { id: "be-croque", name: "Croque monsieur with salad", style: "Classic Belgian", meals: "L", min: 15, kind: "meat", main: "bread, ham, cheese, salad", pork: true },
  ],
  NL: [
    { id: "nl-boerenkool", name: "Kale stamppot with smoked sausage", style: "Classic Dutch", meals: "D", min: 40, kind: "meat", main: "kale, potatoes, smoked sausage", pork: true, season: "cold" },
    { id: "nl-hutspot", name: "Hutspot with meatballs", style: "Classic Dutch", meals: "D", min: 45, kind: "meat", main: "carrots, onions, potatoes, minced beef", season: "cold" },
    { id: "nl-zuurkool", name: "Sauerkraut stamppot with bacon", style: "Classic Dutch", meals: "D", min: 40, kind: "meat", main: "sauerkraut, potatoes, bacon", pork: true, season: "cold" },
    { id: "nl-andijvie", name: "Endive stamppot", style: "Classic Dutch", meals: "D", min: 30, kind: "meat", main: "endive, potatoes, bacon, cheese", pork: true },
    { id: "nl-veg-stamppot", name: "Vegetarian kale stamppot with cheese", style: "Classic Dutch", meals: "D", min: 35, kind: "veg", main: "kale, potatoes, aged cheese, mustard", season: "cold" },
    { id: "nl-erwtensoep", name: "Split pea soup (erwtensoep)", style: "Classic Dutch", meals: "LD", min: 120, kind: "meat", main: "split peas, celeriac, leeks, carrots, smoked sausage", pork: true, season: "cold", batch: true },
    { id: "nl-bruine-bonen", name: "Brown bean soup", style: "Classic Dutch", meals: "LD", min: 40, kind: "vegan", main: "brown beans, onion, carrots, celery", season: "cold", batch: true },
    { id: "nl-hachee", name: "Beef and onion stew (hachee) with red cabbage", style: "Classic Dutch", meals: "D", min: 150, kind: "meat", main: "stewing beef, onions, red cabbage, potatoes", season: "cold", batch: true },
    { id: "nl-gehaktbal", name: "Meatballs with green beans and potatoes", style: "Classic Dutch", meals: "D", min: 45, kind: "meat", main: "minced beef and pork, green beans, potatoes", pork: true },
    { id: "nl-kapucijners", name: "Marrowfat peas with bacon and pickles (kapucijners)", style: "Classic Dutch", meals: "D", min: 30, kind: "meat", main: "marrowfat peas, onion, bacon, gherkins, rice or potatoes", pork: true },
    { id: "nl-bloemkool", name: "Cauliflower with cheese sauce and potatoes", style: "Classic Dutch", meals: "D", min: 35, kind: "veg", main: "cauliflower, milk, cheese, potatoes" },
    { id: "nl-rode-kool", name: "Braised red cabbage with apple and a meatball", style: "Classic Dutch", meals: "D", min: 60, kind: "meat", main: "red cabbage, apples, potatoes, minced beef", season: "cold" },
    { id: "nl-nasi", name: "Nasi goreng with a fried egg", style: "Dutch-Indonesian", meals: "LD", min: 30, kind: "meat", main: "rice, chicken, cabbage, leek, eggs" },
    { id: "nl-bami", name: "Bami goreng", style: "Dutch-Indonesian", meals: "LD", min: 30, kind: "meat", main: "noodles, chicken, cabbage, leek, carrots" },
    { id: "nl-sate", name: "Chicken satay with peanut sauce and rice", style: "Dutch-Indonesian", meals: "D", min: 35, kind: "meat", main: "chicken thighs, peanut butter, rice, cucumber" },
    { id: "nl-roti", name: "Roti with chicken curry and long beans", style: "Dutch-Surinamese", meals: "D", min: 75, kind: "meat", main: "chicken, potatoes, long beans, roti", batch: true },
    { id: "nl-soep-balletjes", name: "Vegetable soup with little meatballs", style: "Classic Dutch", meals: "L", min: 50, kind: "meat", main: "minced beef, carrots, leeks, vermicelli", batch: true },
    { id: "nl-uitsmijter", name: "Uitsmijter (fried eggs on bread with cheese)", style: "Classic Dutch", meals: "BL", min: 10, kind: "veg", main: "eggs, bread, cheese, tomato" },
    { id: "nl-pannenkoeken", name: "Pancakes with apple", style: "Classic Dutch", meals: "LD", min: 30, kind: "veg", main: "flour, milk, eggs, apples" },
    { id: "nl-kibbeling-oven", name: "Oven-baked cod with potatoes and remoulade", style: "Classic Dutch", meals: "D", min: 35, kind: "fish", main: "cod or pollock, potatoes, salad" },
  ],
  FR: [
    { id: "fr-pot-au-feu", name: "Pot-au-feu", style: "Classic French", meals: "LD", min: 180, kind: "meat", main: "beef shin, carrots, leeks, turnips, potatoes", season: "cold", batch: true },
    { id: "fr-bourguignon", name: "Boeuf bourguignon", style: "Classic French", meals: "D", min: 180, kind: "meat", main: "stewing beef, red wine, carrots, mushrooms, onions", season: "cold", batch: true },
    { id: "fr-blanquette", name: "Blanquette (veal or chicken in white sauce) with rice", style: "Classic French", meals: "D", min: 90, kind: "meat", main: "veal or chicken, carrots, mushrooms, cream, rice", season: "cold", batch: true },
    { id: "fr-coq-au-vin", name: "Coq au vin", style: "Classic French", meals: "D", min: 120, kind: "meat", main: "chicken legs, red wine, mushrooms, onions, bacon", pork: true, season: "cold", batch: true },
    { id: "fr-basquaise", name: "Poulet basquaise with rice", style: "Classic French", meals: "D", min: 60, kind: "meat", main: "chicken, peppers, tomatoes, onions, rice", batch: true },
    { id: "fr-poulet-roti", name: "Roast chicken with potatoes", style: "Classic French", meals: "D", min: 75, kind: "meat", main: "chicken, potatoes, garlic, thyme" },
    { id: "fr-hachis", name: "Hachis parmentier", style: "Classic French", meals: "D", min: 60, kind: "meat", main: "minced beef, potatoes, onion, cheese", batch: true },
    { id: "fr-lentilles", name: "Lentils with sausages", style: "Classic French", meals: "D", min: 45, kind: "meat", main: "green lentils, Toulouse or Morteau sausage, carrots, onion", pork: true, season: "cold" },
    { id: "fr-ratatouille", name: "Ratatouille with rice or bread", style: "Classic French", meals: "LD", min: 60, kind: "vegan", main: "aubergine, courgette, peppers, tomatoes, onion", season: "warm", batch: true },
    { id: "fr-piperade", name: "Piperade with eggs", style: "Classic French", meals: "LD", min: 30, kind: "veg", main: "peppers, tomatoes, onion, eggs", season: "warm" },
    { id: "fr-quiche-lorraine", name: "Quiche lorraine with green salad", style: "Classic French", meals: "LD", min: 60, kind: "meat", main: "pastry, bacon, eggs, cream", pork: true },
    { id: "fr-quiche-poireaux", name: "Leek quiche with green salad", style: "Classic French", meals: "LD", min: 60, kind: "veg", main: "pastry, leeks, eggs, cream, cheese", season: "cold" },
    { id: "fr-soupe-oignon", name: "French onion soup", style: "Classic French", meals: "LD", min: 60, kind: "veg", main: "onions, stock, bread, cheese", season: "cold" },
    { id: "fr-potage", name: "Potage de légumes", style: "Classic French", meals: "L", min: 40, kind: "vegan", main: "leeks, carrots, potatoes, turnip", batch: true },
    { id: "fr-gratin", name: "Gratin dauphinois with green salad", style: "Classic French", meals: "D", min: 75, kind: "veg", main: "potatoes, milk, cream, garlic" },
    { id: "fr-nicoise", name: "Salade niçoise", style: "Classic French", meals: "L", min: 25, kind: "fish", main: "tuna, eggs, green beans, potatoes, tomatoes, olives", season: "warm" },
    { id: "fr-brandade", name: "Cod and potato gratin (brandade parmentière)", style: "Classic French", meals: "D", min: 60, kind: "fish", main: "cod, potatoes, garlic, milk" },
    { id: "fr-papillote", name: "Fish en papillote with vegetables", style: "Classic French", meals: "D", min: 30, kind: "fish", main: "white fish or salmon, courgette, carrots, lemon" },
    { id: "fr-omelette", name: "Omelette aux fines herbes with salad", style: "Classic French", meals: "LD", min: 10, kind: "veg", main: "eggs, chives, parsley, salad" },
    { id: "fr-tartiflette", name: "Tartiflette with green salad", style: "Classic French", meals: "D", min: 60, kind: "meat", main: "potatoes, reblochon, bacon, onions", pork: true, season: "cold" },
  ],
  DE: [
    { id: "de-linsen", name: "Lentil stew with sausages (Linseneintopf)", style: "Classic German", meals: "LD", min: 60, kind: "meat", main: "lentils, potatoes, carrots, celeriac, Wiener sausages", pork: true, season: "cold", batch: true },
    { id: "de-kartoffelsuppe", name: "Potato soup (Kartoffelsuppe)", style: "Classic German", meals: "LD", min: 40, kind: "veg", main: "potatoes, carrots, leeks, celeriac", batch: true },
    { id: "de-gulasch", name: "Goulash with potatoes or noodles", style: "Classic German", meals: "D", min: 120, kind: "meat", main: "stewing beef, onions, paprika, potatoes", season: "cold", batch: true },
    { id: "de-rouladen", name: "Beef rouladen with red cabbage", style: "Classic German", meals: "D", min: 120, kind: "meat", main: "beef slices, bacon, gherkins, onion, red cabbage", pork: true, season: "cold" },
    { id: "de-frikadellen", name: "Frikadellen with potato salad", style: "Classic German", meals: "LD", min: 40, kind: "meat", main: "minced beef and pork, potatoes, gherkins", pork: true },
    { id: "de-kaesespaetzle", name: "Käsespätzle with crispy onions and salad", style: "Classic German", meals: "D", min: 40, kind: "veg", main: "spätzle, cheese, onions, salad" },
    { id: "de-maultaschen", name: "Maultaschen in broth", style: "Classic German", meals: "LD", min: 20, kind: "meat", main: "maultaschen, stock, chives", pork: true },
    { id: "de-kohlrouladen", name: "Cabbage rolls (Kohlrouladen)", style: "Classic German", meals: "D", min: 90, kind: "meat", main: "white cabbage, minced beef and pork, potatoes", pork: true, season: "cold", batch: true },
    { id: "de-kartoffelpuffer", name: "Potato pancakes with apple sauce", style: "Classic German", meals: "LD", min: 40, kind: "veg", main: "potatoes, onion, eggs, apples" },
    { id: "de-bauernfruehstueck", name: "Farmer's breakfast (fried potatoes with egg)", style: "Classic German", meals: "BLD", min: 30, kind: "veg", main: "potatoes, eggs, onion, gherkins" },
    { id: "de-senffisch", name: "Fish in mustard sauce with potatoes", style: "Classic German", meals: "D", min: 30, kind: "fish", main: "pollock or cod, mustard, potatoes, dill" },
    { id: "de-schnitzel", name: "Schnitzel with potato salad", style: "Classic German", meals: "D", min: 40, kind: "meat", main: "pork or chicken escalopes, breadcrumbs, potatoes, cucumber", pork: true },
    { id: "de-spargel", name: "Asparagus with new potatoes and ham", style: "Classic German", meals: "D", min: 40, kind: "meat", main: "white asparagus, new potatoes, ham, butter", pork: true, season: "warm" },
    { id: "de-paprika", name: "Stuffed peppers with rice", style: "Classic German", meals: "D", min: 60, kind: "meat", main: "peppers, minced beef, rice, tomatoes", batch: true },
    { id: "de-flammkuchen", name: "Flammkuchen with salad", style: "Classic German", meals: "LD", min: 30, kind: "meat", main: "flatbread dough, crème fraîche, onions, bacon", pork: true },
    { id: "de-frikassee", name: "Chicken fricassee with rice", style: "Classic German", meals: "D", min: 45, kind: "meat", main: "chicken, mushrooms, peas, asparagus, rice" },
    { id: "de-weisskohl", name: "White cabbage stew (Weißkohleintopf)", style: "Classic German", meals: "LD", min: 60, kind: "meat", main: "white cabbage, potatoes, carrots, minced beef", season: "cold", batch: true },
    { id: "de-milchreis", name: "Rice pudding with cinnamon and fruit", style: "Classic German", meals: "BL", min: 40, kind: "veg", main: "pudding rice, milk, cinnamon, fruit" },
    { id: "de-quark", name: "Potatoes with herb quark and linseed oil", style: "Classic German", meals: "LD", min: 30, kind: "veg", main: "potatoes, quark, herbs, linseed oil" },
  ],
  CH: [
    { id: "ch-papet", name: "Papet vaudois (leeks and potatoes with sausage)", style: "Classic Swiss", meals: "D", min: 60, kind: "meat", main: "leeks, potatoes, saucisse aux choux", pork: true, season: "cold" },
    { id: "ch-rosti", name: "Rösti with a fried egg and salad", style: "Classic Swiss", meals: "LD", min: 35, kind: "veg", main: "potatoes, eggs, salad" },
    { id: "ch-geschnetzeltes", name: "Zürcher Geschnetzeltes with rösti", style: "Classic Swiss", meals: "D", min: 40, kind: "meat", main: "veal or chicken strips, mushrooms, cream, potatoes" },
    { id: "ch-aelplermagronen", name: "Älplermagronen with apple sauce", style: "Classic Swiss", meals: "D", min: 40, kind: "veg", main: "macaroni, potatoes, cheese, onions, apples" },
    { id: "ch-gerstensuppe", name: "Bündner barley soup", style: "Classic Swiss", meals: "LD", min: 90, kind: "meat", main: "pearl barley, carrots, leeks, celeriac, smoked ham", pork: true, season: "cold", batch: true },
    { id: "ch-raclette", name: "Raclette with potatoes and pickles", style: "Classic Swiss", meals: "D", min: 30, kind: "veg", main: "raclette cheese, potatoes, gherkins, pickled onions", season: "cold" },
    { id: "ch-cholera", name: "Cholera (Valais potato and apple pie)", style: "Classic Swiss", meals: "LD", min: 75, kind: "veg", main: "pastry, potatoes, leeks, apples, cheese", season: "cold" },
    { id: "ch-polenta-ragout", name: "Polenta with beef ragout", style: "Classic Swiss (Ticino)", meals: "D", min: 90, kind: "meat", main: "polenta, stewing beef, tomatoes, onions", season: "cold", batch: true },
    { id: "ch-risotto", name: "Ticino saffron risotto", style: "Classic Swiss (Ticino)", meals: "LD", min: 35, kind: "veg", main: "risotto rice, saffron, onion, parmesan" },
    { id: "ch-gemuesewaehe", name: "Vegetable tart (Gemüsewähe)", style: "Classic Swiss", meals: "LD", min: 50, kind: "veg", main: "pastry, leeks or spinach, eggs, cream, cheese" },
    { id: "ch-kaesewaehe", name: "Cheese tart (Käsewähe) with salad", style: "Classic Swiss", meals: "LD", min: 50, kind: "veg", main: "pastry, Gruyère, eggs, milk, salad" },
    { id: "ch-perch", name: "Perch fillets with lemon butter and potatoes", style: "Classic Swiss", meals: "D", min: 25, kind: "fish", main: "perch or white fish fillets, potatoes, lemon" },
    { id: "ch-hackbraten", name: "Meatloaf (Hackbraten) with mash", style: "Classic Swiss", meals: "D", min: 75, kind: "meat", main: "minced beef and pork, potatoes, carrots", pork: true, batch: true },
    { id: "ch-chicken-rice", name: "Chicken with curry sauce and rice (Poulet-Curry)", style: "Classic Swiss", meals: "D", min: 35, kind: "meat", main: "chicken, curry, cream, apple, rice" },
    { id: "ch-gratin", name: "Potato and leek gratin", style: "Classic Swiss", meals: "D", min: 60, kind: "veg", main: "potatoes, leeks, cream, Gruyère", season: "cold" },
    { id: "ch-bircher", name: "Bircher muesli", style: "Classic Swiss", meals: "B", min: 10, kind: "veg", main: "oats, yoghurt, grated apple, lemon, nuts" },
    { id: "ch-salat", name: "Swiss wurst and cheese salad", style: "Classic Swiss", meals: "L", min: 15, kind: "meat", main: "cervelat, Emmental, onions, gherkins", pork: true, season: "warm" },
  ],
  ES: [
    { id: "es-lentejas", name: "Lentil stew with chorizo (lentejas)", style: "Classic Spanish", meals: "LD", min: 60, kind: "meat", main: "lentils, chorizo, potatoes, carrots, peppers", pork: true, season: "cold", batch: true },
    { id: "es-garbanzos-espinacas", name: "Chickpeas with spinach", style: "Classic Spanish", meals: "LD", min: 30, kind: "vegan", main: "chickpeas, spinach, garlic, bread, paprika", batch: true },
    { id: "es-tortilla", name: "Spanish omelette (tortilla de patatas) with salad", style: "Classic Spanish", meals: "LD", min: 40, kind: "veg", main: "potatoes, eggs, onion" },
    { id: "es-paella-verduras", name: "Vegetable paella", style: "Classic Spanish", meals: "D", min: 45, kind: "vegan", main: "paella rice, green beans, peppers, artichokes, tomatoes" },
    { id: "es-arroz-pollo", name: "Rice with chicken (arroz con pollo)", style: "Classic Spanish", meals: "D", min: 50, kind: "meat", main: "chicken, rice, peppers, peas, tomatoes" },
    { id: "es-gazpacho", name: "Gazpacho with bread", style: "Classic Spanish", meals: "L", min: 15, kind: "vegan", main: "tomatoes, cucumber, peppers, garlic, bread", season: "warm", batch: true },
    { id: "es-salmorejo", name: "Salmorejo with egg", style: "Classic Spanish", meals: "L", min: 15, kind: "veg", main: "tomatoes, bread, olive oil, eggs", season: "warm" },
    { id: "es-pisto", name: "Pisto manchego with a fried egg", style: "Classic Spanish", meals: "LD", min: 45, kind: "veg", main: "courgette, peppers, tomatoes, onion, eggs", season: "warm", batch: true },
    { id: "es-merluza", name: "Hake in green sauce with potatoes", style: "Classic Spanish", meals: "D", min: 30, kind: "fish", main: "hake, parsley, garlic, potatoes, peas" },
    { id: "es-marmitako", name: "Tuna and potato stew (marmitako)", style: "Classic Spanish", meals: "LD", min: 45, kind: "fish", main: "tuna, potatoes, peppers, tomatoes", batch: true },
    { id: "es-albondigas", name: "Meatballs in sauce (albóndigas) with rice", style: "Classic Spanish", meals: "D", min: 60, kind: "meat", main: "minced beef and pork, tomatoes, onion, rice", pork: true, batch: true },
    { id: "es-cocido", name: "Cocido madrileño", style: "Classic Spanish", meals: "LD", min: 180, kind: "meat", main: "chickpeas, beef, chicken, chorizo, cabbage, potatoes", pork: true, season: "cold", batch: true },
    { id: "es-pollo-ajillo", name: "Garlic chicken (pollo al ajillo) with potatoes", style: "Classic Spanish", meals: "D", min: 45, kind: "meat", main: "chicken, garlic, potatoes, salad" },
    { id: "es-crema-calabacin", name: "Courgette cream soup", style: "Classic Spanish", meals: "LD", min: 30, kind: "veg", main: "courgettes, potatoes, onion, cheese", batch: true },
    { id: "es-sopa-castellana", name: "Garlic soup (sopa castellana) with egg", style: "Classic Spanish", meals: "LD", min: 30, kind: "meat", main: "bread, garlic, paprika, ham, eggs", pork: true, season: "cold" },
    { id: "es-ensalada-mixta", name: "Mixed salad with tuna and egg (ensalada mixta)", style: "Classic Spanish", meals: "L", min: 15, kind: "fish", main: "lettuce, tomatoes, tuna, eggs, olives" },
    { id: "es-judias", name: "Green beans with potatoes (judías con patatas)", style: "Classic Spanish", meals: "LD", min: 30, kind: "vegan", main: "green beans, potatoes, garlic, paprika" },
    { id: "es-pan-tomate", name: "Toast with tomato and olive oil (pan con tomate)", style: "Classic Spanish", meals: "B", min: 5, kind: "vegan", main: "bread, tomatoes, olive oil" },
  ],
  PT: [
    { id: "pt-caldo-verde", name: "Caldo verde", style: "Classic Portuguese", meals: "LD", min: 40, kind: "meat", main: "kale or collard greens, potatoes, chouriço", pork: true, season: "cold", batch: true },
    { id: "pt-bacalhau-bras", name: "Bacalhau à Brás", style: "Classic Portuguese", meals: "D", min: 35, kind: "fish", main: "salt cod, potatoes, eggs, onions, olives" },
    { id: "pt-peixe-forno", name: "Oven-baked fish with potatoes (peixe no forno)", style: "Classic Portuguese", meals: "D", min: 50, kind: "fish", main: "white fish, potatoes, onions, tomatoes" },
    { id: "pt-sardinhas", name: "Grilled sardines with peppers and potatoes", style: "Classic Portuguese", meals: "D", min: 30, kind: "fish", main: "sardines, peppers, potatoes, salad", season: "warm" },
    { id: "pt-arroz-frango", name: "Chicken rice (arroz de frango)", style: "Classic Portuguese", meals: "D", min: 50, kind: "meat", main: "chicken, rice, onion, tomatoes", batch: true },
    { id: "pt-frango-piri", name: "Piri-piri chicken with rice and salad", style: "Classic Portuguese", meals: "D", min: 50, kind: "meat", main: "chicken, chilli, lemon, rice, salad" },
    { id: "pt-alentejana", name: "Pork and clams (carne de porco à alentejana)", style: "Classic Portuguese", meals: "D", min: 60, kind: "meat", main: "pork, clams, potatoes, coriander", pork: true },
    { id: "pt-feijoada", name: "Portuguese bean stew (feijoada)", style: "Classic Portuguese", meals: "D", min: 120, kind: "meat", main: "beans, pork, chouriço, cabbage, rice", pork: true, season: "cold", batch: true },
    { id: "pt-sopa-legumes", name: "Vegetable soup (sopa de legumes)", style: "Classic Portuguese", meals: "L", min: 40, kind: "vegan", main: "potatoes, carrots, courgette, onion, greens", batch: true },
    { id: "pt-sopa-grao", name: "Chickpea and spinach soup", style: "Classic Portuguese", meals: "LD", min: 35, kind: "vegan", main: "chickpeas, spinach, onion, carrots", batch: true },
    { id: "pt-ervilhas", name: "Peas with poached eggs (ervilhas com ovos)", style: "Classic Portuguese", meals: "LD", min: 35, kind: "veg", main: "peas, eggs, onion, coriander" },
    { id: "pt-arroz-tomate", name: "Tomato rice with fried eggs", style: "Classic Portuguese", meals: "LD", min: 30, kind: "veg", main: "rice, tomatoes, onion, eggs" },
    { id: "pt-empadao", name: "Meat and potato pie (empadão)", style: "Classic Portuguese", meals: "D", min: 70, kind: "meat", main: "minced beef, potatoes, onion, carrots", batch: true },
    { id: "pt-acorda", name: "Bread and garlic soup with egg (açorda alentejana)", style: "Classic Portuguese", meals: "LD", min: 25, kind: "veg", main: "bread, garlic, coriander, eggs" },
    { id: "pt-bifanas", name: "Garlic pork sandwiches (bifanas)", style: "Classic Portuguese", meals: "L", min: 25, kind: "meat", main: "pork steaks, garlic, bread rolls", pork: true },
    { id: "pt-salada-atum", name: "Chickpea and tuna salad", style: "Classic Portuguese", meals: "L", min: 15, kind: "fish", main: "chickpeas, tuna, eggs, onion, parsley" },
  ],
  UK: [
    { id: "uk-cottage-pie", name: "Cottage pie with peas", style: "Classic British", meals: "D", min: 75, kind: "meat", main: "minced beef, carrots, onion, potatoes, peas", season: "cold", batch: true },
    { id: "uk-fish-pie", name: "Fish pie", style: "Classic British", meals: "D", min: 60, kind: "fish", main: "white fish, smoked haddock, potatoes, milk, peas", batch: true },
    { id: "uk-bangers", name: "Sausages and mash with onion gravy", style: "Classic British", meals: "D", min: 40, kind: "meat", main: "sausages, potatoes, onions, greens", pork: true },
    { id: "uk-toad", name: "Toad in the hole with greens", style: "Classic British", meals: "D", min: 50, kind: "meat", main: "sausages, eggs, flour, milk, greens", pork: true },
    { id: "uk-roast-chicken", name: "Roast chicken with roast potatoes and veg", style: "Classic British", meals: "D", min: 90, kind: "meat", main: "chicken, potatoes, carrots, greens" },
    { id: "uk-pea-ham", name: "Pea and ham soup", style: "Classic British", meals: "LD", min: 90, kind: "meat", main: "split peas, ham hock, onion, carrots", pork: true, season: "cold", batch: true },
    { id: "uk-leek-potato", name: "Leek and potato soup", style: "Classic British", meals: "L", min: 35, kind: "veg", main: "leeks, potatoes, onion", batch: true },
    { id: "uk-macaroni", name: "Macaroni cheese with salad", style: "Classic British", meals: "LD", min: 40, kind: "veg", main: "macaroni, cheddar, milk, salad" },
    { id: "uk-cauli-cheese", name: "Cauliflower cheese with jacket potato", style: "Classic British", meals: "D", min: 60, kind: "veg", main: "cauliflower, cheddar, milk, potatoes", season: "cold" },
    { id: "uk-jacket", name: "Jacket potato with beans and cheese", style: "Classic British", meals: "L", min: 70, kind: "veg", main: "potatoes, baked beans, cheddar" },
    { id: "uk-kedgeree", name: "Kedgeree", style: "Classic British", meals: "BLD", min: 35, kind: "fish", main: "smoked haddock, rice, eggs, peas" },
    { id: "uk-hotpot", name: "Lancashire hotpot", style: "Classic British", meals: "D", min: 150, kind: "meat", main: "lamb, onions, potatoes, carrots", season: "cold", batch: true },
    { id: "uk-scotch-broth", name: "Scotch broth", style: "Classic British", meals: "LD", min: 120, kind: "meat", main: "lamb, pearl barley, carrots, swede, leeks", season: "cold", batch: true },
    { id: "uk-tikka", name: "Chicken tikka masala with rice", style: "Classic British", meals: "D", min: 50, kind: "meat", main: "chicken, yoghurt, tomatoes, cream, rice", batch: true },
    { id: "uk-fish-chips", name: "Oven fish and chips with mushy peas", style: "Classic British", meals: "D", min: 45, kind: "fish", main: "cod or haddock, potatoes, peas" },
    { id: "uk-bubble", name: "Bubble and squeak with poached eggs", style: "Classic British", meals: "BLD", min: 25, kind: "veg", main: "potatoes, cabbage or sprouts, eggs" },
    { id: "uk-ploughmans", name: "Ploughman's lunch", style: "Classic British", meals: "L", min: 10, kind: "veg", main: "bread, cheddar, apple, pickle, salad" },
    { id: "uk-rarebit", name: "Welsh rarebit with salad", style: "Classic British", meals: "L", min: 15, kind: "veg", main: "bread, cheddar, mustard, salad" },
    { id: "uk-beans-toast", name: "Beans on toast", style: "Classic British", meals: "BL", min: 10, kind: "vegan", main: "baked beans, wholemeal bread" },
  ],
  MX: [
    { id: "mx-frijoles", name: "Pot beans (frijoles de olla) with tortillas and salsa", style: "Classic Mexican", meals: "LD", min: 120, kind: "vegan", main: "black or pinto beans, onion, tortillas, tomatoes", batch: true },
    { id: "mx-tinga", name: "Chicken tinga tostadas", style: "Classic Mexican", meals: "LD", min: 45, kind: "meat", main: "chicken, tomatoes, chipotle, onion, tostadas", batch: true },
    { id: "mx-pozole", name: "Pozole rojo", style: "Classic Mexican", meals: "D", min: 150, kind: "meat", main: "hominy, pork, guajillo chillies, lettuce, radishes", pork: true, batch: true },
    { id: "mx-sopa-tortilla", name: "Tortilla soup", style: "Classic Mexican", meals: "LD", min: 40, kind: "veg", main: "tomatoes, tortillas, pasilla chilli, avocado, cheese" },
    { id: "mx-chiles-rellenos", name: "Stuffed poblano peppers (chiles rellenos)", style: "Classic Mexican", meals: "D", min: 75, kind: "veg", main: "poblano peppers, cheese, eggs, tomatoes" },
    { id: "mx-enchiladas", name: "Chicken enchiladas verdes", style: "Classic Mexican", meals: "D", min: 50, kind: "meat", main: "chicken, tortillas, tomatillos, cream, cheese" },
    { id: "mx-entomatadas", name: "Entomatadas with cheese", style: "Classic Mexican", meals: "LD", min: 30, kind: "veg", main: "tortillas, tomatoes, cheese, cream, onion" },
    { id: "mx-calabacitas", name: "Calabacitas a la mexicana with rice", style: "Classic Mexican", meals: "LD", min: 25, kind: "veg", main: "courgettes, corn, tomatoes, cheese, rice" },
    { id: "mx-picadillo", name: "Picadillo with rice", style: "Classic Mexican", meals: "LD", min: 40, kind: "meat", main: "minced beef, potatoes, carrots, tomatoes, rice", batch: true },
    { id: "mx-albondigas", name: "Meatballs in chipotle sauce", style: "Classic Mexican", meals: "D", min: 60, kind: "meat", main: "minced beef, rice, tomatoes, chipotle", batch: true },
    { id: "mx-caldo-res", name: "Beef and vegetable soup (caldo de res)", style: "Classic Mexican", meals: "LD", min: 150, kind: "meat", main: "beef shank, corn, courgettes, carrots, cabbage", batch: true },
    { id: "mx-fish-tacos", name: "Fish tacos with cabbage slaw", style: "Classic Mexican", meals: "D", min: 30, kind: "fish", main: "white fish, tortillas, cabbage, lime" },
    { id: "mx-ceviche", name: "Fish ceviche tostadas", style: "Classic Mexican", meals: "L", min: 30, kind: "fish", main: "white fish, lime, tomatoes, onion, tostadas" },
    { id: "mx-sopa-fideo", name: "Noodle soup (sopa de fideo)", style: "Classic Mexican", meals: "L", min: 25, kind: "veg", main: "fideo noodles, tomatoes, onion" },
    { id: "mx-tacos-papa", name: "Crispy potato tacos", style: "Classic Mexican", meals: "LD", min: 40, kind: "veg", main: "potatoes, tortillas, lettuce, cream, salsa" },
    { id: "mx-nopales", name: "Nopales salad with beans", style: "Classic Mexican", meals: "L", min: 20, kind: "vegan", main: "nopales, tomatoes, onion, beans" },
    { id: "mx-huevos-rancheros", name: "Huevos rancheros", style: "Classic Mexican", meals: "BL", min: 20, kind: "veg", main: "eggs, tortillas, tomatoes, beans" },
    { id: "mx-chilaquiles", name: "Chilaquiles verdes", style: "Classic Mexican", meals: "BL", min: 25, kind: "veg", main: "tortillas, tomatillos, cheese, cream, eggs" },
    { id: "mx-huevos-mexicana", name: "Scrambled eggs a la mexicana with beans", style: "Classic Mexican", meals: "B", min: 15, kind: "veg", main: "eggs, tomatoes, onion, chilli, beans, tortillas" },
  ],
};

// Every dish a household in this country can be offered.
export function dishesFor(country) {
  return [...(BY_COUNTRY[country] || []), ...SHARED, ...BREAKFASTS];
}

const ALL = new Map([...SHARED, ...BREAKFASTS, ...Object.values(BY_COUNTRY).flat()].map((d) => [d.id, d]));
export const findDish = (id) => ALL.get(id) || null;

// What each diet allows (kind of dish, and pork). Lactose-free, gluten-free and
// high protein are adaptations the chef makes, not exclusions.
const KINDS = { Vegan: ["vegan"], Vegetarian: ["vegan", "veg"], Pescatarian: ["vegan", "veg", "fish"] };
export function fitsDiet(dish, diet = []) {
  for (const d of diet) if (KINDS[d] && !KINDS[d].includes(dish.kind)) return false;
  if (diet.includes("No pork") && dish.pork) return false;
  return true;
}

// "cold" dishes from October to March, "warm" ones from April to September
// (northern hemisphere; Mexico's seasons are mild, so it has no seasonal dishes).
export function inSeason(dish, month) {
  if (!dish.season) return true;
  const cold = month >= 10 || month <= 3;
  return dish.season === (cold ? "cold" : "warm");
}

// Menus keep a dish id per meal; ids the list doesn't know are dropped, so
// favourites only ever point at real dishes. Returns how many were dropped.
export function checkDishes(plan) {
  let dropped = 0;
  for (const d of Array.isArray(plan?.days) ? plan.days : []) {
    for (const k of ["breakfastDish", "lunchDish", "dinnerDish"]) {
      if (d[k] && !ALL.has(d[k])) { d[k] = ""; dropped++; }
    }
  }
  return dropped;
}

// ---------- for the recipe browser ----------

// The cuisine a dish is filed under: "Classic Belgian" → "Belgian",
// "Weeknight Indian" → "Indian", "Classic Swiss (Ticino)" → "Swiss", "Weeknight classic" → "Everyday".
export const cuisineOf = (dish) => dish.style === "Weeknight classic" ? "Everyday" : dish.style.replace(/^(Classic|Weeknight) /, "").replace(/ \(.*\)$/, "");

// English Wikipedia articles whose free photo shows the dish (or a close
// relative of it). The browser loads the photos itself; dishes without an
// article, or whose article has no free photo, get a drawn tile instead.
export const WIKI = {
  "x-dal": "Dal", "x-chana": "Chana masala", "x-aloo-gobi": "Aloo gobi", "x-chicken-curry": "Chicken curry",
  "x-fried-rice": "Fried rice", "x-green-curry": "Green curry", "x-salmon-teriyaki": "Teriyaki", "x-minestrone": "Minestrone",
  "x-pasta-fagioli": "Pasta e fagioli", "x-pomodoro": "Pasta al pomodoro", "x-bolognese": "Bolognese sauce", "x-lasagne": "Lasagna",
  "x-mushroom-risotto": "Risotto", "x-frittata": "Frittata", "x-shakshuka": "Shakshouka", "x-lentil-soup": "Lentil soup",
  "x-hummus-wraps": "Hummus", "x-greek-salad": "Greek salad", "x-chili": "Chili con carne", "x-veg-soup": "Vegetable soup",
  "x-pumpkin-soup": "Pumpkin soup", "x-omelette": "Omelette",
  "b-porridge": "Porridge", "b-yoghurt": "Granola", "b-muesli": "Muesli", "b-scrambled-spinach": "Scrambled eggs",
  "b-banana-pancakes": "Pancake", "b-smoothie": "Smoothie",
  "be-stoofvlees": "Carbonade flamande", "be-waterzooi": "Waterzooi", "be-vol-au-vent": "Vol-au-vent", "be-stoemp": "Stoemp",
  "be-mussels": "Moules-frites", "be-tomato-soup": "Tomato soup", "be-croque": "Croque monsieur",
  "nl-boerenkool": "Stamppot", "nl-hutspot": "Hutspot", "nl-erwtensoep": "Pea soup", "nl-hachee": "Hachee",
  "nl-nasi": "Nasi goreng", "nl-bami": "Mie goreng", "nl-sate": "Satay", "nl-uitsmijter": "Uitsmijter", "nl-pannenkoeken": "Pannenkoek",
  "fr-pot-au-feu": "Pot-au-feu", "fr-bourguignon": "Beef bourguignon", "fr-blanquette": "Blanquette de veau", "fr-coq-au-vin": "Coq au vin",
  "fr-poulet-roti": "Roast chicken", "fr-hachis": "Hachis Parmentier", "fr-ratatouille": "Ratatouille", "fr-piperade": "Piperade",
  "fr-quiche-lorraine": "Quiche", "fr-soupe-oignon": "French onion soup", "fr-gratin": "Gratin dauphinois", "fr-nicoise": "Salade niçoise",
  "fr-brandade": "Brandade", "fr-papillote": "En papillote", "fr-tartiflette": "Tartiflette",
  "de-kartoffelsuppe": "Potato soup", "de-gulasch": "Goulash", "de-rouladen": "Rouladen", "de-frikadellen": "Frikadeller",
  "de-kaesespaetzle": "Käsespätzle", "de-maultaschen": "Maultasche", "de-kohlrouladen": "Cabbage roll", "de-kartoffelpuffer": "Potato pancake",
  "de-bauernfruehstueck": "Bauernfrühstück", "de-schnitzel": "Schnitzel", "de-paprika": "Stuffed peppers", "de-flammkuchen": "Tarte flambée",
  "de-frikassee": "Fricassee", "de-milchreis": "Rice pudding",
  "ch-papet": "Papet vaudois", "ch-rosti": "Rösti", "ch-geschnetzeltes": "Zürcher Geschnetzeltes", "ch-aelplermagronen": "Älplermagronen",
  "ch-raclette": "Raclette", "ch-cholera": "Cholera (food)", "ch-polenta-ragout": "Polenta", "ch-risotto": "Risotto alla milanese",
  "ch-hackbraten": "Meatloaf", "ch-bircher": "Muesli",
  "es-garbanzos-espinacas": "Espinacas con garbanzos", "es-tortilla": "Spanish omelette", "es-paella-verduras": "Paella",
  "es-arroz-pollo": "Arroz con pollo", "es-gazpacho": "Gazpacho", "es-salmorejo": "Salmorejo", "es-pisto": "Pisto",
  "es-marmitako": "Marmitako", "es-cocido": "Cocido madrileño", "es-sopa-castellana": "Garlic soup", "es-pan-tomate": "Pa amb tomàquet",
  "pt-caldo-verde": "Caldo verde", "pt-bacalhau-bras": "Bacalhau à Brás", "pt-alentejana": "Carne de porco à alentejana",
  "pt-feijoada": "Feijoada", "pt-acorda": "Açorda", "pt-bifanas": "Bifana",
  "uk-cottage-pie": "Shepherd's pie", "uk-fish-pie": "Fish pie", "uk-bangers": "Bangers and mash", "uk-toad": "Toad in the hole",
  "uk-roast-chicken": "Sunday roast", "uk-macaroni": "Macaroni and cheese", "uk-cauli-cheese": "Cauliflower cheese", "uk-jacket": "Baked potato",
  "uk-kedgeree": "Kedgeree", "uk-hotpot": "Lancashire hotpot", "uk-scotch-broth": "Scotch broth", "uk-tikka": "Chicken tikka masala",
  "uk-fish-chips": "Fish and chips", "uk-bubble": "Bubble and squeak", "uk-ploughmans": "Ploughman's lunch", "uk-rarebit": "Welsh rarebit",
  "uk-beans-toast": "Beans on toast",
  "mx-pozole": "Pozole", "mx-sopa-tortilla": "Tortilla soup", "mx-chiles-rellenos": "Chile relleno", "mx-enchiladas": "Enchilada",
  "mx-picadillo": "Picadillo", "mx-fish-tacos": "Fish taco", "mx-ceviche": "Ceviche", "mx-sopa-fideo": "Sopa de fideo",
  "mx-huevos-rancheros": "Huevos rancheros", "mx-chilaquiles": "Chilaquiles",
};

// A drawn tile for dishes without a photo: an emoji from what the dish is.
const EMOJI = [
  [/soup|minestrone|broth|caldo|potage|pozole|açorda|gazpacho|salmorejo|erwtensoep/i, "🍲"],
  [/curry|dal|masala|aloo/i, "🍛"],
  [/stew|rabbit|pork and clams|stoofvlees|goulash|hachee|bourguignon|blanquette|coq au vin|pot-au-feu|hotpot|cocido|feijoada|waterzooi|lentejas|ragout|tinga/i, "🥘"],
  [/spaghetti|pasta|lasagne|macaroni|tagliatelle|ragù|spätzle|magronen|maultaschen|noodle|bami/i, "🍝"],
  [/risotto|paella|rice|nasi|arroz|kedgeree/i, "🍚"],
  [/taco|tostada|enchilada|entomatada|chilaquiles|tortilla soup/i, "🌮"],
  [/salmon|cod|fish|hake|sardine|tuna|perch|mussel|shrimp|bacalhau|ceviche|brandade|marmitako/i, "🐟"],
  [/chicken|poulet|frango/i, "🍗"],
  [/salad|salade|ensalada/i, "🥗"],
  [/omelette|egg|huevos|frittata|shakshuka|tortilla de patatas|uitsmijter|piperade/i, "🍳"],
  [/pancake|pannenkoek|puffer/i, "🥞"],
  [/porridge|oats|muesli|yoghurt|granola|rice pudding/i, "🥣"],
  [/smoothie/i, "🥤"],
  [/toast|bread|sandwich|croque|bifana|rarebit|ploughman|flammkuchen|pan con tomate/i, "🥪"],
  [/quiche|\btart\b|pie|wähe|cholera|empadão/i, "🥧"],
  [/sausage|toad in the hole/i, "🌭"],
  [/pepper|poblano/i, "🫑"],
  [/stamppot|hachis|stoemp|rösti|potato|mash|gratin|papet|raclette|tartiflette|jacket|bubble/i, "🥔"],
  [/meatball|balletjes|boulets|frikadellen|albóndigas|gehakt|meatloaf|hackbraten/i, "🧆"],
  [/bean|chickpea|chili|frijoles|lentil|peas/i, "🫘"],
  [/cabbage|kale|chicory|witloof|asparagus|cauliflower|vegetable|ratatouille|pisto|calabacitas|nopales/i, "🥬"],
];
// The main part of the name decides first ("Chana masala with rice" is a curry).
export function emojiFor(dish) {
  const head = dish.name.split(/ with | and | in | on /)[0];
  return (EMOJI.find(([re]) => re.test(head)) || EMOJI.find(([re]) => re.test(dish.name)) || [, "🍽️"])[1];
}
