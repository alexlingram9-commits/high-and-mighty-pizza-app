/**
 * REWARDS (sample program)
 * ------------------------
 * High & Mighty's website says the Cowboy Pizza Club is "coming soon."
 * These point values are a demo for this app. They are not official shop rules.
 * Change POINTS_PER_DOLLAR and the list below. Each reward points at real
 * menu item ids from data/menu.ts.
 */

export const POINTS_PER_DOLLAR = 10;

export const REWARDS_PROGRAM_NAME = "Cowboy Pizza Club";

/** $1 off costs 1,000 points. The biggest reward is $20 off for 20,000 points. */
export const CASH_BACK_POINTS_PER_DOLLAR = 1000;
export const MAX_CASH_BACK_CENTS = 2000;

export type Reward = {
  id: string;
  name: string;
  detail: string;
  points: number;
  /** Menu item ids the guest can take when they redeem. Empty for cash back. */
  itemIds: string[];
  /** Used when the menu item has sizes. Omit to use the item's first size. */
  sizeId?: string;
  /** Dollars taken off the food total, in cents. Never above MAX_CASH_BACK_CENTS. */
  cashBackCents?: number;
};

export const rewards: Reward[] = [
  {
    id: "free-drink",
    name: "Free can soda",
    detail: "Any canned soda: Pepsi, Diet Pepsi, Sprite, Orange, or Dr Pepper.",
    points: 200,
    itemIds: ["pepsi", "diet-pepsi", "sprite", "orange-soda", "dr-pepper"],
  },
  {
    id: "free-ambrosia",
    name: "Free ambrosia",
    detail: "One regular house ambrosia.",
    points: 400,
    itemIds: ["ambrosia"],
    sizeId: "regular",
  },
  {
    id: "free-bread",
    name: "Free garlic cheese bread",
    detail: "One order of garlic cheese bread.",
    points: 700,
    itemIds: ["garlic-cheese-bread"],
  },
  {
    id: "free-kids",
    name: "Free kids pizza",
    detail: "A kids build-your-own cheese pizza, without extra toppings.",
    points: 1200,
    itemIds: ["build-your-own"],
    sizeId: "kids",
  },
  {
    id: "free-classic",
    name: "Free classic pizza",
    detail: "Any High End Classic pie, without extra toppings.",
    points: 2000,
    itemIds: [
      "pepperoni",
      "three-cheese",
      "margherita",
      "far-west-bbq-hawaiian",
      "land-of-plenty",
      "urban-cowboy",
    ],
  },
  {
    id: "cash-5",
    name: "$5 off",
    detail: "Cash back on this order. 1,000 points is $1 off.",
    points: 5000,
    itemIds: [],
    cashBackCents: 500,
  },
  {
    id: "cash-10",
    name: "$10 off",
    detail: "Cash back on this order. One reward per order, and it does not stack.",
    points: 10000,
    itemIds: [],
    cashBackCents: 1000,
  },
  {
    id: "cash-20",
    name: "$20 off",
    detail: "The biggest cash-back reward: $20 off for 20,000 points. Nothing higher.",
    points: 20000,
    itemIds: [],
    cashBackCents: 2000,
  },
];

/** How many points a food subtotal earns. Tax and delivery do not count. */
export function pointsForSpend(foodChargeCents: number): number {
  return Math.floor((foodChargeCents / 100) * POINTS_PER_DOLLAR);
}

export function nextRewardTarget(availablePoints: number): {
  reward: Reward | null;
  progress: number;
  remaining: number;
} {
  const upcoming =
    [...rewards].sort((a, b) => a.points - b.points).find((reward) => reward.points > availablePoints) ??
    null;
  if (!upcoming) {
    return { reward: null, progress: 1, remaining: 0 };
  }
  return {
    reward: upcoming,
    progress: Math.max(0, Math.min(1, availablePoints / upcoming.points)),
    remaining: upcoming.points - availablePoints,
  };
}
