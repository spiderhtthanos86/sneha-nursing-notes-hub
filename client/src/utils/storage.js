const STORAGE_KEY = "sneha_nursing_recent_orders_v1";

export function getSavedOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrderToLocal(orderEntry) {
  try {
    const existing = getSavedOrders().filter(
      (item) => item.orderNumber !== orderEntry.orderNumber
    );
    const updated = [orderEntry, ...existing].slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}
