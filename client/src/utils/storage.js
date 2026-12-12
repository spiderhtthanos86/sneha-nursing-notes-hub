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

export function triggerBrowserDownload(url) {
  if (!url || !isSafeHttpUrl(url)) return;
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function isSafeHttpUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  return /^https?:\/\//i.test(trimmed);
}

export async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {
      error: `Server returned an unexpected response (HTTP ${res.status}). Please try again.`,
    };
  }
}
