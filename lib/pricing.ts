import { MAX_CASH_BACK_CENTS, pointsForSpend } from "../data/rewards";
import { store } from "../data/store";
import type { CartLine, Fulfillment, LineSelection, MenuItem, MenuOption, MenuOptionGroup } from "../types";

export type Quote = {
  foodMenuCents: number;
  rewardSavingsCents: number;
  /** Dollars taken off by cash back. Never more than the food total or $20. */
  cashBackCents: number;
  foodChargeCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
  pointsToEarn: number;
};

export function selectionFrom(group: MenuOptionGroup, option: MenuOption): LineSelection {
  return {
    groupId: group.id,
    groupName: group.name,
    optionId: option.id,
    optionName: option.name,
    priceCents: option.priceCents,
    priceSource: option.priceSource,
  };
}

/** First choice of each required single-choice group. Extras start unselected. */
export function defaultSelections(item: MenuItem): LineSelection[] {
  const selections: LineSelection[] = [];
  for (const group of item.optionGroups ?? []) {
    if (group.required && group.kind === "single" && group.options[0]) {
      selections.push(selectionFrom(group, group.options[0]));
    }
  }
  return selections;
}

export function defaultSizeId(item: MenuItem): string | undefined {
  return item.sizes?.[0]?.id;
}

export function unitPriceCents(
  item: MenuItem,
  sizeId: string | undefined,
  selections: { priceCents: number }[],
): number {
  const size = item.sizes?.find((entry) => entry.id === sizeId);
  const base = size ? size.priceCents : item.priceCents;
  const extras = selections.reduce((sum, selection) => sum + selection.priceCents, 0);
  return base + extras;
}

export function selectionError(item: MenuItem, selections: LineSelection[]): string | null {
  for (const group of item.optionGroups ?? []) {
    const chosen = selections.filter((selection) => selection.groupId === group.id);
    if (group.required && chosen.length === 0) {
      return `Choose ${group.name.toLowerCase()}.`;
    }
    if (group.kind === "single" && chosen.length > 1) {
      return `Pick one ${group.name.toLowerCase()}.`;
    }
    if (group.max && chosen.length > group.max) {
      return `Pick up to ${group.max} ${group.name.toLowerCase()}.`;
    }
  }
  return null;
}

export function optionPriceLabel(option: MenuOption): string {
  if (option.priceSource === "estimate" && option.priceCents === 0) return "Price not published";
  if (option.priceCents === 0) return "Included";
  const money = `+${formatSigned(option.priceCents)}`;
  return option.priceSource === "estimate" ? `${money} est.` : money;
}

function formatSigned(cents: number): string {
  const whole = Math.floor(cents / 100);
  const fraction = cents % 100;
  if (fraction === 0) return `$${whole}`;
  return `$${whole}.${fraction.toString().padStart(2, "0")}`;
}

export function displayPrice(item: MenuItem): { cents: number; from: boolean; unlisted: boolean } {
  if (item.orderable === false && item.priceCents === 0) {
    return { cents: 0, from: false, unlisted: true };
  }
  if (item.sizes && item.sizes.length > 1) {
    return {
      cents: Math.min(...item.sizes.map((size) => size.priceCents)),
      from: true,
      unlisted: false,
    };
  }
  return { cents: item.priceCents, from: false, unlisted: false };
}

export function buildLine(
  item: MenuItem,
  args: {
    sizeId?: string;
    selections: LineSelection[];
    quantity: number;
    rewardId?: string;
  },
): Omit<CartLine, "lineId"> {
  const size = item.sizes?.find((entry) => entry.id === args.sizeId) ?? item.sizes?.[0];
  const menuPrice = unitPriceCents(item, size?.id, args.selections);
  return {
    itemId: item.id,
    name: item.name,
    quantity: args.quantity,
    unitPriceCents: args.rewardId ? 0 : menuPrice,
    compareAtCents: menuPrice,
    sizeId: size?.id,
    sizeName: size?.name,
    selections: args.selections,
    rewardId: args.rewardId,
  };
}

export function lineDetail(line: CartLine): string {
  return [line.sizeName, ...line.selections.map((selection) => selection.optionName)]
    .filter((part): part is string => Boolean(part))
    .join(" · ");
}

export function lineHasEstimate(line: CartLine): boolean {
  return line.selections.some((selection) => selection.priceSource === "estimate" && selection.priceCents > 0);
}

export function taxOnCents(taxableCents: number, rate = store.taxRate): number {
  return Math.round(taxableCents * rate);
}

export function quoteCart(lines: CartLine[], fulfillment: Fulfillment, requestedCashBackCents = 0): Quote {
  const foodMenuCents = lines.reduce((sum, line) => sum + line.compareAtCents * line.quantity, 0);
  const foodBeforeCashBack = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const cashBackCents = Math.min(
    Math.max(0, requestedCashBackCents),
    foodBeforeCashBack,
    MAX_CASH_BACK_CENTS,
  );
  const foodChargeCents = foodBeforeCashBack - cashBackCents;
  const deliveryFeeCents =
    fulfillment === "delivery" && store.deliveryOffered ? store.deliveryFeeCents : 0;
  const taxCents = taxOnCents(foodChargeCents);
  return {
    foodMenuCents,
    rewardSavingsCents: foodMenuCents - foodBeforeCashBack,
    cashBackCents,
    foodChargeCents,
    deliveryFeeCents,
    taxCents,
    totalCents: foodChargeCents + deliveryFeeCents + taxCents,
    pointsToEarn: pointsForSpend(foodChargeCents),
  };
}
