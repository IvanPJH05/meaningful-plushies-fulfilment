import type { Order } from "./types";

const metaPurchaseWindowMs = 7 * 24 * 60 * 60 * 1000;

export function isMetaPurchaseExpired(order: Pick<Order, "orderDate" | "importedAt">, now = Date.now()) {
  const occurredAt = Date.parse(order.orderDate || order.importedAt);
  return occurredAt < now - metaPurchaseWindowMs;
}
