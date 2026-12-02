import type { OrderStatus } from "../types";

/**
 * Demo kitchen clock. A real app would get these updates from the shop.
 * Received for the first 12 seconds, preparing until 32 seconds, then ready.
 * Reopening the app keeps the right step because it is based on the order time.
 */
export const DEMO_PREPARING_AFTER_MS = 12_000;
export const DEMO_READY_AFTER_MS = 32_000;

export function orderStatus(createdAt: string, now = Date.now()): OrderStatus {
  const elapsed = now - new Date(createdAt).getTime();
  if (!Number.isFinite(elapsed) || elapsed < DEMO_PREPARING_AFTER_MS) return "received";
  if (elapsed < DEMO_READY_AFTER_MS) return "preparing";
  return "ready";
}

export function statusLabel(status: OrderStatus): string {
  if (status === "received") return "Received";
  if (status === "preparing") return "Preparing";
  return "Ready";
}

export function statusDetail(status: OrderStatus, fulfillment: "pickup" | "delivery"): string {
  if (status === "received") return "The shop has the order.";
  if (status === "preparing") return "They're making it now.";
  return fulfillment === "delivery" ? "It's ready to head out." : "It's ready for pickup.";
}
