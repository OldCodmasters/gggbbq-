import type { MenuItem, ModifierGroup } from "./types";

const MEAT_TEMP: ModifierGroup[] = [
  {
    id: "doneness",
    name: "Doneness",
    required: false,
    multi: false,
    options: [
      { id: "moist", name: "Moist (fattier)", priceDelta: 0 },
      { id: "lean", name: "Lean", priceDelta: 0 },
    ],
  },
];

const SAUCE_GROUP: ModifierGroup[] = [
  {
    id: "sauce",
    name: "Sauce",
    required: false,
    multi: true,
    options: [
      { id: "sweet", name: "Sweet & Smoky", priceDelta: 0 },
      { id: "spicy", name: "Texas Spicy", priceDelta: 0 },
      { id: "vinegar", name: "Carolina Vinegar", priceDelta: 0 },
      { id: "extra", name: "Extra sauce on side", priceDelta: 50 },
    ],
  },
];

const SIZE_GROUP = (small: number, large: number): ModifierGroup[] => [
  {
    id: "size",
    name: "Size",
    required: true,
    multi: false,
    options: [
      { id: "regular", name: "Regular", priceDelta: 0 },
      { id: "large", name: `Large (+$${((large - small) / 100).toFixed(2)})`, priceDelta: large - small },
    ],
  },
];

export const MENU: MenuItem[] = [
  {
    id: "brisket-plate",
    category: "Plates",
    name: "Brisket Plate",
    description: "16-hour smoked brisket, two sides, pickles, onion, white bread",
    price: 1995,
    emoji: "🥩",
    popular: true,
    modifierGroups: [...SIZE_GROUP(1995, 2495), ...MEAT_TEMP, ...SAUCE_GROUP],
  },
  {
    id: "pulled-pork-plate",
    category: "Plates",
    name: "Pulled Pork Plate",
    description: "Hand-pulled smoked pork shoulder, two sides, slaw, bun",
    price: 1695,
    emoji: "🐖",
    popular: true,
    modifierGroups: [...SIZE_GROUP(1695, 2095), ...SAUCE_GROUP],
  },
  {
    id: "ribs-half",
    category: "Plates",
    name: "Half Rack Ribs",
    description: "Slow-smoked St. Louis cut, dry-rubbed and glazed",
    price: 1895,
    emoji: "🍖",
    modifierGroups: SAUCE_GROUP,
  },
  {
    id: "smoked-chicken",
    category: "Plates",
    name: "Smoked Half Chicken",
    description: "Cherrywood-smoked, crispy skin, two sides",
    price: 1495,
    emoji: "🍗",
    modifierGroups: SAUCE_GROUP,
  },
  {
    id: "brisket-sandwich",
    category: "Sandwiches",
    name: "Brisket Sandwich",
    description: "Chopped brisket, slaw, pickles, brioche bun",
    price: 1295,
    emoji: "🥪",
    popular: true,
    modifierGroups: SAUCE_GROUP,
  },
  {
    id: "pulled-pork-sandwich",
    category: "Sandwiches",
    name: "Pulled Pork Sandwich",
    description: "Pulled pork, slaw, pickles, brioche bun",
    price: 1095,
    emoji: "🥪",
    modifierGroups: SAUCE_GROUP,
  },
  {
    id: "mac",
    category: "Sides",
    name: "Smoked Mac & Cheese",
    description: "Three-cheese, smoked, breadcrumb top",
    price: 595,
    emoji: "🧀",
  },
  {
    id: "beans",
    category: "Sides",
    name: "Brisket Beans",
    description: "Slow-cooked with burnt ends",
    price: 495,
    emoji: "🫘",
  },
  {
    id: "slaw",
    category: "Sides",
    name: "Carolina Slaw",
    description: "Vinegar-based, crunchy",
    price: 395,
    emoji: "🥬",
  },
  {
    id: "potato-salad",
    category: "Sides",
    name: "Loaded Potato Salad",
    description: "Bacon, scallion, sour cream",
    price: 495,
    emoji: "🥔",
  },
  {
    id: "cornbread",
    category: "Sides",
    name: "Honey Cornbread",
    description: "Buttery, slightly sweet",
    price: 350,
    emoji: "🌽",
  },
  {
    id: "soda",
    category: "Drinks",
    name: "Soda",
    description: "Mexican Coke, Sprite, Dr Pepper",
    price: 350,
    emoji: "🥤",
    modifierGroups: [
      {
        id: "soda-pick",
        name: "Pick one",
        required: true,
        multi: false,
        options: [
          { id: "coke", name: "Mexican Coke", priceDelta: 0 },
          { id: "sprite", name: "Sprite", priceDelta: 0 },
          { id: "dp", name: "Dr Pepper", priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: "tea",
    category: "Drinks",
    name: "Sweet Tea",
    description: "House-brewed, served cold",
    price: 300,
    emoji: "🧊",
  },
];

export function categories(): string[] {
  const out: string[] = [];
  for (const m of MENU) if (!out.includes(m.category)) out.push(m.category);
  return out;
}

export function getMenuItem(id: string): MenuItem | undefined {
  return MENU.find((m) => m.id === id);
}
