// Count only real, unprocessed orders from the canonical Orders RPC.
export function countNewOrders(orders) {
  if (!Array.isArray(orders)) throw new Error("Invalid orders snapshot");
  return orders.filter(order => order?.status === "NEW" &&
    order.origin !== "regression_test" &&
    !/^PNTEST/i.test(String(order.order_id || ""))).length;
}

export function countPreviewNewOrders(orders, environment) {
  if (environment !== "preview") return 0;
  if (!Array.isArray(orders)) throw new Error("Invalid preview orders snapshot");
  return orders.filter(order => order?.status === "NEW" &&
    order.environment === "preview" && /^PNTEST-/i.test(String(order.order_id || ""))).length;
}
