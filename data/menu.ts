import type { MenuCategory, MenuItem, MenuOption, MenuOptionGroup } from "../types";

/**
 * Photos supplied for the pies they match. Other items still use the emoji placeholder.
 * These are not labeled as official restaurant photography.
 */
const photos = {
  pepperoni: require("../assets/menu/pepperoni.png"),
  cheese: require("../assets/menu/cheese.png"),
  margherita: require("../assets/menu/margherita.png"),
  hawaiian: require("../assets/menu/hawaiian.png"),
  landOfPlenty: require("../assets/menu/land-of-plenty.png"),
  bbqChicken: require("../assets/menu/bbq-chicken.png"),
  bbqCombo: require("../assets/menu/bbq-combo.png"),
  triTip: require("../assets/menu/tri-tip.png"),
  spicyCowboy: require("../assets/menu/spicy-cowboy.png"),
} as const;

/**
 * MENU
 * ----
 * This is the only file you need to edit to change items and prices.
 * Screens read this list. You do not have to change the UI code.
 *
 * Prices are in cents so $20.00 is written as 2000. That avoids rounding bugs.
 *
 * Where this came from (checked December 2, 2026):
 * - Live ordering page (Toast), used when it disagrees with the website:
 *   https://order.highandmightypizza.com/order/high-and-mighty-pizza-joint-7661-monterey-rd
 * - Website menu: https://highandmightypizza.com/menu/
 * - Weekday deals: https://highandmightypizza.com/
 *
 * The website menu is shorter. Toast also lists Urban Cowboy, the Fall Special,
 * pasta, Fancy Legs, garlic cheese bread, side sauces, a soup special, and
 * more drinks. Those are included here because they are on the live order page.
 *
 * priceSource on an add-on:
 * - "published" = the price was on the public order page
 * - "included"  = part of the item, no extra charge
 * - "estimate"  = NOT published. The screen shows "est." Change these.
 *
 * A few add-on prices were visible on the order page: BBQ chicken +$4,
 * fresh mozzarella +$2, Monterey jack +$2, and "no cheese" at no charge.
 * Other topping prices were not published. They are estimated at $2 (the
 * published cheese add-on) or $4 (the published chicken add-on).
 */

const standardTopping = (id: string, name: string): MenuOption => ({
  id,
  name,
  priceCents: 200,
  priceSource: "estimate",
});

const premiumTopping = (id: string, name: string): MenuOption => ({
  id,
  name,
  priceCents: 400,
  priceSource: "estimate",
});

const EXTRA_TOPPINGS: MenuOptionGroup = {
  id: "toppings",
  name: "Extra toppings",
  kind: "multi",
  required: false,
  max: 10,
  help: "BBQ chicken +$4 and the cheeses +$2 are from the live order page. Prices marked est. were not published.",
  options: [
    { id: "bbq-chicken", name: "BBQ chicken", priceCents: 400, priceSource: "published" },
    { id: "fresh-mozzarella", name: "Fresh mozzarella", priceCents: 200, priceSource: "published" },
    { id: "monterey-jack", name: "Monterey jack", priceCents: 200, priceSource: "published" },
    standardTopping("pepperoni", "Pepperoni"),
    standardTopping("smoked-ham", "Smoked ham"),
    standardTopping("pineapple", "Pineapple"),
    standardTopping("black-olives", "Black olives"),
    standardTopping("bell-pepper", "Bell pepper"),
    standardTopping("tomato", "Tomato"),
    standardTopping("mushroom", "Mushroom"),
    standardTopping("onion", "Onion"),
    standardTopping("garlic", "Garlic"),
    standardTopping("jalapeno", "Jalapeno"),
    standardTopping("cilantro", "Cilantro"),
    standardTopping("ricotta", "Ricotta"),
    standardTopping("basil", "Basil"),
    premiumTopping("brisket", "Brisket"),
    premiumTopping("tri-tip", "Tri-tip"),
    premiumTopping("hot-link", "Hot link"),
    premiumTopping("chorizo", "Chorizo"),
    premiumTopping("bacon", "Bacon"),
    premiumTopping("prosciutto", "Prosciutto"),
  ],
};

const CRUST: MenuOptionGroup = {
  id: "crust",
  name: "Crust",
  kind: "single",
  required: true,
  help: "Pies are wood-fired. Deep dish is on the menu (Urban Cowboy) but an upcharge was not published, so it stays $0 until you set one.",
  options: [
    { id: "wood-fired", name: "House wood-fired", priceCents: 0, priceSource: "included" },
    { id: "deep-dish", name: "Deep dish", priceCents: 0, priceSource: "estimate" },
  ],
};

const PIZZA_OPTIONS: MenuOptionGroup[] = [CRUST, EXTRA_TOPPINGS];

const BYO_CHEESE: MenuOptionGroup = {
  id: "cheese",
  name: "Cheese",
  kind: "single",
  required: true,
  help: "“No cheese,” fresh mozzarella +$2, and Monterey jack +$2 were on the order page. The house blend is the cheese already included in the BYO price.",
  options: [
    { id: "house", name: "House cheese blend", priceCents: 0, priceSource: "included" },
    { id: "fresh-mozzarella", name: "Fresh mozzarella", priceCents: 200, priceSource: "published" },
    { id: "monterey-jack", name: "Monterey jack", priceCents: 200, priceSource: "published" },
    { id: "no-cheese", name: "No cheese", priceCents: 0, priceSource: "published" },
  ],
};

const BYO_SAUCE: MenuOptionGroup = {
  id: "sauce",
  name: "Sauce",
  kind: "single",
  required: true,
  help: "Separate sauce prices were not published, so each sauce is included in the pizza price until you change it.",
  options: [
    { id: "red", name: "Red sauce", priceCents: 0, priceSource: "included" },
    { id: "bbq", name: "House BBQ", priceCents: 0, priceSource: "included" },
    { id: "pesto", name: "Basil pesto", priceCents: 0, priceSource: "included" },
    { id: "garlic-oil", name: "Garlic oil", priceCents: 0, priceSource: "included" },
  ],
};

const FANCY_LEGS_SAUCE: MenuOptionGroup = {
  id: "sauce",
  name: "Sauce",
  kind: "single",
  required: true,
  options: [
    { id: "smoked-bbq", name: "Real Smoked BBQ", priceCents: 0, priceSource: "included" },
    { id: "buffalo", name: "Buffalo", priceCents: 0, priceSource: "included" },
    { id: "cowboy-butter", name: "Cowboy Butter", priceCents: 0, priceSource: "included" },
  ],
};

/** The website did not say which pizzas count. Edit this list to limit the deal. */
const FEAST_PIZZAS: MenuOption[] = [
  ["pepperoni", "Pepperoni"],
  ["three-cheese", "3 Cheese"],
  ["margherita", "Margherita"],
  ["far-west-bbq-hawaiian", "Far West BBQ Hawaiian"],
  ["land-of-plenty", "Land of Plenty"],
  ["urban-cowboy", "Urban Cowboy"],
  ["bbq-chicken", "BBQ Chicken"],
  ["bbq-combo", "BBQ Combo"],
  ["jalapeno-tri-tip", "Jalapeno Tri-Tip"],
  ["spicy-cowboy", "Spicy Cowboy"],
  ["chicken-pesto", "Chicken Pesto"],
  ["fall-special", "Fall Special"],
].map(([id, name]) => ({ id, name, priceCents: 0, priceSource: "included" as const }));

const DEAL_SALADS: MenuOption[] = [
  { id: "caesar-salad", name: "Caesar salad", priceCents: 0, priceSource: "included" },
  { id: "caprese-salad", name: "Caprese salad", priceCents: 0, priceSource: "included" },
  { id: "caprese-plate", name: "Caprese plate", priceCents: 0, priceSource: "included" },
];

const LONE_STAR_TOPPINGS: MenuOption[] = EXTRA_TOPPINGS.options.map((option) => ({
  ...option,
  priceCents: 0,
  priceSource: "included" as const,
}));

export const categories: MenuCategory[] = [
  { id: "deals", name: "Deals", blurb: "Weekday bundles from the website" },
  { id: "classics", name: "Classics", blurb: "High End Classics" },
  { id: "specials", name: "Specials", blurb: "Mighty Special pies" },
  { id: "byo", name: "Build Your Own", blurb: "Cheese pie plus toppings" },
  { id: "sides", name: "Sides & Salads", blurb: "House bites" },
  { id: "pasta", name: "Pasta", blurb: "From the live ordering menu" },
  { id: "drinks", name: "Drinks", blurb: "Cans, bottles, and fountain drinks" },
];

export const items: MenuItem[] = [
  {
    id: "lone-star",
    name: "The Lone Star",
    description:
      "A one-topping pizza, a salad, and a small ambrosia. The website offers this Monday through Wednesday, dine in or to-go.",
    categoryId: "deals",
    priceCents: 2900,
    priceSource: "both",
    badge: "Mon–Wed",
    featured: true,
    emoji: "⭐",
    accent: "#B02F00",
    optionGroups: [
      {
        id: "topping",
        name: "Included topping",
        kind: "single",
        required: true,
        help: "The deal includes one topping. The website does not list an extra charge by topping, so every topping here is included.",
        options: LONE_STAR_TOPPINGS,
      },
      {
        id: "salad",
        name: "Salad",
        kind: "single",
        required: true,
        options: DEAL_SALADS,
      },
    ],
  },
  {
    id: "family-feast",
    name: "The Family Feast",
    description:
      "Two pizzas, a salad, and a pint of ambrosia. The website offers this Monday through Wednesday.",
    categoryId: "deals",
    priceCents: 5900,
    priceSource: "both",
    badge: "Mon–Wed",
    featured: true,
    emoji: "⭐",
    accent: "#FBA800",
    optionGroups: [
      {
        id: "pizza-1",
        name: "First pizza",
        kind: "single",
        required: true,
        help: "The website does not limit which pizzas are included. Edit this list if some pies should cost extra.",
        options: FEAST_PIZZAS,
      },
      {
        id: "pizza-2",
        name: "Second pizza",
        kind: "single",
        required: true,
        options: FEAST_PIZZAS,
      },
      {
        id: "salad",
        name: "Salad",
        kind: "single",
        required: true,
        options: DEAL_SALADS,
      },
    ],
  },
  {
    id: "pepperoni",
    name: "Pepperoni",
    description: "Pepperoni.",
    categoryId: "classics",
    priceCents: 2000,
    priceSource: "both",
    featured: true,
    emoji: "🍕",
    image: photos.pepperoni,
    accent: "#38A0B1",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "three-cheese",
    name: "3 Cheese",
    image: photos.cheese,
    description: "Fresh mozzarella, mozzarella, parmesan and Romano cheeses.",
    categoryId: "classics",
    priceCents: 2000,
    priceSource: "both",
    emoji: "🧀",
    accent: "#CF5C36",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "margherita",
    name: "Margherita",
    image: photos.margherita,
    description: "Fresh mozzarella and basil.",
    categoryId: "classics",
    priceCents: 2100,
    priceSource: "toast",
    priceNote:
      "The website spells this Margarita and lists $20. The live ordering page lists Margherita at $21.",
    emoji: "🌿",
    accent: "#361206",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "far-west-bbq-hawaiian",
    name: "Far West BBQ Hawaiian",
    image: photos.hawaiian,
    description: "Smoked ham, fresh cut pineapple.",
    categoryId: "classics",
    priceCents: 2400,
    priceSource: "both",
    featured: true,
    emoji: "🍍",
    accent: "#032348",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "land-of-plenty",
    name: "Land of Plenty",
    image: photos.landOfPlenty,
    description: "Black olives, bell pepper, tomatoes, mushrooms, garlic.",
    categoryId: "classics",
    priceCents: 2500,
    priceSource: "toast",
    priceNote: "The website menu lists $24. The live ordering page listed $25.",
    emoji: "🍕",
    accent: "#E83300",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "urban-cowboy",
    name: "Urban Cowboy",
    description: "Deep dish pepperoni and cheese pizza.",
    categoryId: "classics",
    priceCents: 2600,
    priceSource: "toast",
    emoji: "🍕",
    accent: "#212322",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "bbq-chicken",
    name: "BBQ Chicken",
    image: photos.bbqChicken,
    description: "Real smoked chicken in house BBQ sauce with onions, cilantro, and garlic.",
    categoryId: "specials",
    priceCents: 2500,
    priceSource: "both",
    featured: true,
    emoji: "🔥",
    accent: "#B02F00",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "chicken-pesto",
    name: "Chicken Pesto",
    description:
      "Basil pesto sauce with chicken and roasted tomato, topped with parmesan Romano blend and fresh basil.",
    categoryId: "specials",
    priceCents: 2500,
    priceSource: "both",
    emoji: "🌿",
    accent: "#FBA800",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "fall-special",
    name: "Fall Special",
    description: "Butternut squash, prosciutto, ricotta, sage, and garlic oil.",
    categoryId: "specials",
    priceCents: 2500,
    priceSource: "toast",
    badge: "Seasonal",
    emoji: "🍂",
    accent: "#38A0B1",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "bbq-combo",
    name: "BBQ Combo",
    image: photos.bbqCombo,
    description: "Hot link, brisket, onions, bell peppers, roasted tomatoes and garlic.",
    categoryId: "specials",
    priceCents: 2600,
    priceSource: "both",
    emoji: "🔥",
    accent: "#CF5C36",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "jalapeno-tri-tip",
    name: "Jalapeno Tri-Tip",
    image: photos.triTip,
    description: "Real smoked tri-tip and jalapeno.",
    categoryId: "specials",
    priceCents: 2600,
    priceSource: "both",
    featured: true,
    emoji: "🥩",
    accent: "#361206",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "spicy-cowboy",
    name: "Spicy Cowboy",
    image: photos.spicyCowboy,
    description: "Pepperoni, hot link, chorizo and cilantro.",
    categoryId: "specials",
    priceCents: 2600,
    priceSource: "both",
    featured: true,
    emoji: "🌶️",
    accent: "#032348",
    optionGroups: PIZZA_OPTIONS,
  },
  {
    id: "build-your-own",
    name: "Build Your Own",
    description:
      "Cheese pizza plus the toppings you pick. The ordering page lists a 12 inch for $19 and a kids pie for $12.",
    categoryId: "byo",
    priceCents: 1200,
    priceSource: "both",
    emoji: "🧀",
    accent: "#E83300",
    sizes: [
      { id: "12", name: "12 inch", priceCents: 1900 },
      { id: "kids", name: "Kids", priceCents: 1200 },
    ],
    optionGroups: [CRUST, BYO_SAUCE, BYO_CHEESE, EXTRA_TOPPINGS],
  },
  {
    id: "half-and-half",
    name: "Half and Half",
    description:
      "Listed on the ordering page. No price was published, so the app will not add it to an order until you set one below.",
    categoryId: "byo",
    priceCents: 0,
    priceSource: "toast",
    priceNote: "No price was listed. Set priceCents in data/menu.ts to make this orderable.",
    orderable: false,
    emoji: "🍕",
    accent: "#212322",
  },
  {
    id: "ambrosia",
    name: "Ambrosia",
    description: "House ambrosia. The menu lists a regular for $4 and a pint for $12. Ingredients were not published.",
    categoryId: "sides",
    priceCents: 400,
    priceSource: "both",
    emoji: "🍨",
    accent: "#B02F00",
    sizes: [
      { id: "regular", name: "Regular", priceCents: 400 },
      { id: "pint", name: "Pint", priceCents: 1200 },
    ],
  },
  {
    id: "caesar-salad",
    name: "Caesar Salad",
    description: "Caesar salad.",
    categoryId: "sides",
    priceCents: 1200,
    priceSource: "both",
    emoji: "🥗",
    accent: "#FBA800",
  },
  {
    id: "caprese-salad",
    name: "Caprese Salad",
    description: "Caprese salad.",
    categoryId: "sides",
    priceCents: 1300,
    priceSource: "both",
    emoji: "🥗",
    accent: "#38A0B1",
  },
  {
    id: "caprese-plate",
    name: "Caprese Plate",
    description: "Caprese plate.",
    categoryId: "sides",
    priceCents: 1000,
    priceSource: "both",
    emoji: "🥗",
    accent: "#CF5C36",
  },
  {
    id: "garlic-cheese-bread",
    name: "Garlic Cheese Bread",
    description: "Garlic cheese bread.",
    categoryId: "sides",
    priceCents: 700,
    priceSource: "toast",
    emoji: "🍞",
    accent: "#361206",
  },
  {
    id: "fancy-legs",
    name: "Fancy Legs",
    description:
      "Four French drumsticks coated in your choice of sauce: Real Smoked BBQ, Buffalo, or Cowboy Butter.",
    categoryId: "sides",
    priceCents: 1500,
    priceSource: "toast",
    emoji: "🍗",
    accent: "#032348",
    optionGroups: [FANCY_LEGS_SAUCE],
  },
  {
    id: "butternut-squash-soup",
    name: "Butternut Squash Soup Special",
    description: "Butternut squash soup, side salad, and bread.",
    categoryId: "sides",
    priceCents: 1499,
    priceSource: "toast",
    badge: "Special",
    emoji: "🥣",
    accent: "#E83300",
  },
  {
    id: "side-ranch",
    name: "Side Ranch",
    description: "Side of ranch.",
    categoryId: "sides",
    priceCents: 50,
    priceSource: "toast",
    emoji: "🥫",
    accent: "#212322",
  },
  {
    id: "side-marinara",
    name: "Side Marinara",
    description: "Side of marinara.",
    categoryId: "sides",
    priceCents: 100,
    priceSource: "toast",
    emoji: "🥫",
    accent: "#B02F00",
  },
  {
    id: "side-bbq-drizzle",
    name: "Side BBQ Drizzle",
    description: "Side of BBQ drizzle.",
    categoryId: "sides",
    priceCents: 100,
    priceSource: "toast",
    emoji: "🥫",
    accent: "#FBA800",
  },
  {
    id: "bbq-pasta-brisket",
    name: "Real Smoked BBQ Pasta w/Brisket",
    description: "Real smoked BBQ pasta with brisket. A fuller ingredient list was not published.",
    categoryId: "pasta",
    priceCents: 1600,
    priceSource: "toast",
    emoji: "🍝",
    accent: "#38A0B1",
  },
  {
    id: "red-sauce-pasta",
    name: "Red Sauce Pasta",
    description: "Red sauce pasta. A fuller ingredient list was not published.",
    categoryId: "pasta",
    priceCents: 1400,
    priceSource: "toast",
    emoji: "🍝",
    accent: "#CF5C36",
  },
  {
    id: "pesto-pasta-bacon",
    name: "Pesto Pasta w/Bacon",
    description: "Pesto pasta with bacon. A fuller ingredient list was not published.",
    categoryId: "pasta",
    priceCents: 1600,
    priceSource: "toast",
    emoji: "🍝",
    accent: "#361206",
  },
  {
    id: "alfredo-pasta-chicken",
    name: "Alfredo Pasta w/Chicken",
    description: "Alfredo pasta with chicken. A fuller ingredient list was not published.",
    categoryId: "pasta",
    priceCents: 1600,
    priceSource: "toast",
    emoji: "🍝",
    accent: "#032348",
  },
  {
    id: "pepsi",
    name: "Pepsi",
    description: "Canned soda.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "both",
    emoji: "🥤",
    accent: "#E83300",
  },
  {
    id: "diet-pepsi",
    name: "Diet Pepsi",
    description: "Canned soda.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "both",
    emoji: "🥤",
    accent: "#212322",
  },
  {
    id: "sprite",
    name: "Sprite",
    description: "Canned soda.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "both",
    emoji: "🥤",
    accent: "#B02F00",
  },
  {
    id: "orange-soda",
    name: "Orange",
    description: "Canned orange soda.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "both",
    emoji: "🥤",
    accent: "#FBA800",
  },
  {
    id: "dr-pepper",
    name: "Dr Pepper",
    description: "Canned soda.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "both",
    emoji: "🥤",
    accent: "#38A0B1",
  },
  {
    id: "root-beer",
    name: "Root Beer Bottle",
    description: "Bottled root beer.",
    categoryId: "drinks",
    priceCents: 500,
    priceSource: "both",
    emoji: "🍺",
    accent: "#CF5C36",
  },
  {
    id: "bottled-water",
    name: "Bottled Water",
    description: "Bottled water.",
    categoryId: "drinks",
    priceCents: 300,
    priceSource: "toast",
    emoji: "💧",
    accent: "#361206",
  },
  {
    id: "san-pelligrino",
    name: "San Pelligrino",
    description: "Listed under this spelling on the menu.",
    categoryId: "drinks",
    priceCents: 400,
    priceSource: "both",
    emoji: "🫧",
    accent: "#032348",
  },
  {
    id: "martinelli",
    name: "Martinelli Apple Juice",
    description: "Apple juice.",
    categoryId: "drinks",
    priceCents: 400,
    priceSource: "both",
    emoji: "🧃",
    accent: "#E83300",
  },
  {
    id: "fountain-craft-soda",
    name: "Fountain Craft Soda",
    description: "Fountain craft soda.",
    categoryId: "drinks",
    priceCents: 400,
    priceSource: "toast",
    emoji: "🥤",
    accent: "#212322",
  },
  {
    id: "iced-tea",
    name: "Iced Tea",
    description: "Iced tea.",
    categoryId: "drinks",
    priceCents: 400,
    priceSource: "toast",
    emoji: "🧋",
    accent: "#B02F00",
  },
  {
    id: "lemonade",
    name: "Lemonade",
    description: "Lemonade.",
    categoryId: "drinks",
    priceCents: 400,
    priceSource: "toast",
    emoji: "🍋",
    accent: "#FBA800",
  },
];

export function getItem(id: string): MenuItem | undefined {
  return items.find((item) => item.id === id);
}

export function getCategory(id: string): MenuCategory | undefined {
  return categories.find((category) => category.id === id);
}
