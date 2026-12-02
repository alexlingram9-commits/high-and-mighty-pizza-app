/** Shared types. Menu prices and names live in data/menu.ts, not here. */

export type PriceSource = "published" | "included" | "estimate" | "unlisted";

export type MenuOption = {
  id: string;
  name: string;
  /** Extra charge in cents. 0 means no extra charge. */
  priceCents: number;
  priceSource: PriceSource;
};

export type MenuOptionGroup = {
  id: string;
  name: string;
  kind: "single" | "multi";
  required: boolean;
  /** For multi groups, the most options a guest can pick. */
  max?: number;
  /** Shown under the group title. Use this to explain estimate prices. */
  help?: string;
  options: MenuOption[];
};

export type MenuSize = {
  id: string;
  name: string;
  priceCents: number;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  /**
   * Base price in cents ($20 is 2000).
   * If `sizes` is set, the size price replaces this number.
   */
  priceCents: number;
  /** Shown on the item screen when sources disagree or a price is missing. */
  priceNote?: string;
  priceSource: "toast" | "website" | "both";
  /** False when we should show the item but not sell it (for example, no published price). */
  orderable?: boolean;
  sizes?: MenuSize[];
  optionGroups?: MenuOptionGroup[];
  featured?: boolean;
  badge?: string;
  emoji: string;
  /** Photo for this item. Omit it and the emoji placeholder is used. */
  image?: number;
  /** Background color for the photo placeholder. */
  accent: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  blurb: string;
};

export type LineSelection = {
  groupId: string;
  groupName: string;
  optionId: string;
  optionName: string;
  priceCents: number;
  priceSource: PriceSource;
};

export type CartLine = {
  lineId: string;
  itemId: string;
  name: string;
  quantity: number;
  /** What the guest pays for one. Reward lines are 0. */
  unitPriceCents: number;
  /** Menu price for one before a reward zeros it out. */
  compareAtCents: number;
  sizeId?: string;
  sizeName?: string;
  selections: LineSelection[];
  /** Set when this line was added from the rewards catalog. */
  rewardId?: string;
};

export type Fulfillment = "pickup" | "delivery";
export type TimeMode = "asap" | "scheduled";
export type OrderStatus = "received" | "preparing" | "ready";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  items: CartLine[];
  fulfillment: Fulfillment;
  deliveryStreet?: string;
  deliveryNotes?: string;
  timeMode: TimeMode;
  scheduledFor?: string;
  contactName: string;
  contactPhone: string;
  kitchenNote?: string;
  foodMenuCents: number;
  rewardSavingsCents: number;
  cashBackCents?: number;
  foodChargeCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
  pointsEarned: number;
  pointsRedeemed: number;
  payment: {
    provider: "mock";
    status: "succeeded";
    transactionId: string;
    last4: string;
  };
};

export type CashBack = {
  rewardId: string;
  name: string;
  cents: number;
  points: number;
};

export type PointsEvent = {
  id: string;
  at: string;
  label: string;
  delta: number;
  balanceAfter: number;
};

/** Stored only on this phone. Not a real online account. */
export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  points: number;
  pointsHistory: PointsEvent[];
  orders: Order[];
  favorites: string[];
  createdAt: string;
};
