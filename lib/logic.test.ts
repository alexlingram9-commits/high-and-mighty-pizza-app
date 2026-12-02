import assert from "node:assert/strict";
import test from "node:test";

import { getItem, items } from "../data/menu.ts";
import { MAX_CASH_BACK_CENTS, rewards } from "../data/rewards.ts";
import { store } from "../data/store.ts";
import { holidayName, hoursLabel, isOpen, thanksgivingDay, upcomingSlots } from "./hours.ts";
import { DEMO_READY_AFTER_MS, orderStatus } from "./orders.ts";
import {
  buildLine,
  defaultSelections,
  optionPriceLabel,
  quoteCart,
  selectionFrom,
  unitPriceCents,
} from "./pricing.ts";

test("menu ids are unique and rewards point at real items", () => {
  const ids = items.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of items) {
    assert.ok(item.categoryId === "deals" || item.categoryId === "classics" || item.categoryId === "specials" || item.categoryId === "byo" || item.categoryId === "sides" || item.categoryId === "pasta" || item.categoryId === "drinks");
  }
  for (const reward of rewards) {
    for (const itemId of reward.itemIds) {
      const item = getItem(itemId);
      assert.ok(item, `${reward.id} missing ${itemId}`);
      assert.notEqual(item?.orderable, false);
      if (reward.sizeId) {
        assert.ok(item?.sizes?.some((size) => size.id === reward.sizeId));
      }
    }
  }
});

test("published prices match the public menu", () => {
  assert.equal(getItem("pepperoni")?.priceCents, 2000);
  assert.equal(getItem("bbq-chicken")?.priceCents, 2500);
  assert.equal(getItem("land-of-plenty")?.priceCents, 2500);
  assert.equal(getItem("margherita")?.priceCents, 2100);
  assert.equal(getItem("fancy-legs")?.priceCents, 1500);
  assert.equal(getItem("side-ranch")?.priceCents, 50);
  assert.equal(getItem("family-feast")?.priceCents, 5900);
  assert.equal(getItem("lone-star")?.priceCents, 2900);
  assert.equal(getItem("butternut-squash-soup")?.priceCents, 1499);
  assert.equal(getItem("half-and-half")?.orderable, false);
  const byo = getItem("build-your-own");
  assert.equal(byo?.sizes?.find((size) => size.id === "12")?.priceCents, 1900);
  assert.equal(byo?.sizes?.find((size) => size.id === "kids")?.priceCents, 1200);
});

test("build your own price adds the published chicken topping", () => {
  const item = getItem("build-your-own");
  assert.ok(item);
  const selections = defaultSelections(item);
  assert.equal(unitPriceCents(item, "12", selections), 1900);
  assert.equal(unitPriceCents(item, "kids", selections), 1200);
  const group = item.optionGroups?.find((entry) => entry.id === "toppings");
  const chicken = group?.options.find((option) => option.id === "bbq-chicken");
  assert.ok(group && chicken);
  assert.equal(chicken.priceSource, "published");
  assert.equal(unitPriceCents(item, "12", [...selections, selectionFrom(group, chicken)]), 2300);
  const pepperoni = group.options.find((option) => option.id === "pepperoni");
  assert.equal(pepperoni && optionPriceLabel(pepperoni), "+$2 est.");
});

test("quote adds Gilroy tax and a sample delivery fee, and points ignore tax", () => {
  const item = getItem("pepperoni");
  assert.ok(item);
  const line = { ...buildLine(item, { selections: defaultSelections(item), quantity: 1 }), lineId: "line-1" };
  const pickup = quoteCart([line], "pickup");
  assert.equal(pickup.foodChargeCents, 2000);
  assert.equal(pickup.taxCents, Math.round(2000 * store.taxRate));
  assert.equal(pickup.taxCents, 195);
  assert.equal(pickup.totalCents, 2195);
  assert.equal(pickup.pointsToEarn, 200);
  const delivery = quoteCart([line], "delivery");
  assert.equal(delivery.deliveryFeeCents, store.deliveryFeeCents);
  assert.equal(delivery.totalCents, 2195 + store.deliveryFeeCents);
  assert.equal(delivery.pointsToEarn, 200);
});

test("a reward line is free but still shows the menu price as savings", () => {
  const item = getItem("pepsi");
  assert.ok(item);
  const line = { ...buildLine(item, { selections: [], quantity: 1, rewardId: "free-drink" }), lineId: "line-2" };
  assert.equal(line.unitPriceCents, 0);
  assert.equal(line.compareAtCents, 300);
  const quote = quoteCart([line], "pickup");
  assert.equal(quote.rewardSavingsCents, 300);
  assert.equal(quote.totalCents, 0);
  assert.equal(quote.pointsToEarn, 0);
});

test("Gilroy hours follow Pacific time and holiday closures", () => {
  assert.equal(thanksgivingDay(2026), 26);
  assert.equal(holidayName(2026, 11, 26), "Thanksgiving");
  assert.equal(holidayName(2026, 12, 25), "Christmas");
  const openAfternoon = new Date("2026-12-02T23:00:00.000Z");
  assert.equal(isOpen(openAfternoon), true);
  assert.equal(hoursLabel(openAfternoon), "Open today until 9:00 PM");
  const beforeOpen = new Date("2026-12-02T18:30:00.000Z");
  assert.equal(isOpen(beforeOpen), false);
  const atClose = new Date("2026-12-03T05:00:00.000Z");
  assert.equal(isOpen(atClose), false);
  const justBeforeClose = new Date("2026-12-03T04:59:00.000Z");
  assert.equal(isOpen(justBeforeClose), true);
  assert.equal(isOpen(new Date("2026-11-26T20:00:00.000Z")), false);
  assert.equal(isOpen(new Date("2026-12-25T20:00:00.000Z")), false);
  const slots = upcomingSlots(openAfternoon, 1);
  assert.ok(slots.length > 0);
  assert.ok(slots.every((slot) => new Date(slot.iso).getTime() >= openAfternoon.getTime()));
  assert.match(slots[0].label, /^Today/);
});

test("cash back is $1 per 1000 points and never more than $20", () => {
  const cash = rewards.filter((reward) => reward.cashBackCents);
  assert.ok(cash.length >= 1);
  for (const reward of cash) {
    assert.ok((reward.cashBackCents ?? 0) <= MAX_CASH_BACK_CENTS);
    assert.equal(reward.points, ((reward.cashBackCents ?? 0) / 100) * 1000);
  }
  const twenty = rewards.find((reward) => reward.id === "cash-20");
  assert.equal(twenty?.cashBackCents, 2000);
  assert.equal(twenty?.points, 20000);
  const item = getItem("pepperoni");
  assert.ok(item);
  const line = { ...buildLine(item, { selections: defaultSelections(item), quantity: 1 }), lineId: "cash" };
  const full = quoteCart([line], "pickup", 2000);
  assert.equal(full.cashBackCents, 2000);
  assert.equal(full.foodChargeCents, 0);
  assert.equal(full.taxCents, 0);
  const tooBig = quoteCart(
    [{ ...line, unitPriceCents: 500, compareAtCents: 500 }],
    "pickup",
    5000,
  );
  assert.equal(tooBig.cashBackCents, 500);
});

test("order status follows the demo clock", () => {
  const created = "2026-12-02T20:00:00.000Z";
  const start = new Date(created).getTime();
  assert.equal(orderStatus(created, start + 1000), "received");
  assert.equal(orderStatus(created, start + 20_000), "preparing");
  assert.equal(orderStatus(created, start + DEMO_READY_AFTER_MS), "ready");
});
