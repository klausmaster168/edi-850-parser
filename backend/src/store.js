/**
 * store.js
 * --------
 * In-memory storage for parsed orders (NO database).
 * Data resets when backend restarts.
 */

const orders = [];

/** Upsert order by PO number (latest upload wins). */
function upsertOrder(order) {
  const idx = orders.findIndex((o) => o.poNumber === order.poNumber);
  if (idx >= 0) orders[idx] = order;
  else orders.push(order);
}

/**
 * Get all orders with optional customer filter.
 * Filter matches sender/receiver/shipTo name/code.
 */
function getOrders({ customer } = {}) {
  const c = (customer || "").toLowerCase().trim();
  if (!c) return [...orders];

  return orders.filter((o) => {
    const hay = [o.sender, o.receiver, o.shipTo?.name, o.shipTo?.code]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(c);
  });
}

/** Find one order by PO number. */
function getOrderByPoNumber(poNumber) {
  return orders.find((o) => o.poNumber === poNumber) || null;
}

/** Build summary stats across stored orders. */
function getSummary() {
  const totalOrders = orders.length;
  let totalLines = 0;
  let totalValue = 0;

  const byCustomerMap = new Map(); // sender -> bucket

  for (const o of orders) {
    totalLines += o.lineItems.length;
    totalValue += o.totalValue;

    const key = o.sender || "UNKNOWN";
    if (!byCustomerMap.has(key)) {
      byCustomerMap.set(key, { customer: key, orders: 0, lines: 0, value: 0 });
    }
    const b = byCustomerMap.get(key);
    b.orders += 1;
    b.lines += o.lineItems.length;
    b.value += o.totalValue;
  }

  const byCustomer = Array.from(byCustomerMap.values())
    .map((b) => ({ ...b, value: Math.round(b.value * 100) / 100 }))
    .sort((a, b) => b.value - a.value);

  return {
    totalOrders,
    totalLines,
    totalValue: Math.round(totalValue * 100) / 100,
    byCustomer
  };
}

module.exports = { upsertOrder, getOrders, getOrderByPoNumber, getSummary };
