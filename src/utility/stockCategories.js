import { useSyncExternalStore } from "react";

import { fetchMyInventory } from "../api/supervisorApi";
import { qty } from "./stockRules";

/**
 * Categories of the products the supervisor currently holds, shared by My Stock and the
 * drawer's sub-list. Only categories with some stock / used / damaged quantity are listed.
 * My Stock publishes after every load; the drawer can also refresh it on its own.
 */

export const NO_CATEGORY = "none";

export const categoryKey = (item) => (item.categoryId != null ? String(item.categoryId) : NO_CATEGORY);

export const isHeld = (item) =>
  qty(item.stockQuantity) + qty(item.usedQuantity) + qty(item.damagedQuantity) > 0;

let categories = [];
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => categories;

// [{ key, name, count }] sorted by name, "No category" last
export function publishStockCategories(inventory) {
  const byKey = new Map();
  (inventory || []).filter(isHeld).forEach((item) => {
    const key = categoryKey(item);
    const entry = byKey.get(key) || { key, name: item.categoryName || "No category", count: 0 };
    entry.count += 1;
    byKey.set(key, entry);
  });
  const next = [...byKey.values()].sort((a, b) => {
    if (a.key === NO_CATEGORY) return 1;
    if (b.key === NO_CATEGORY) return -1;
    return a.name.localeCompare(b.name);
  });
  if (JSON.stringify(next) === JSON.stringify(categories)) return;
  categories = next;
  listeners.forEach((listener) => listener());
}

export async function refreshStockCategories() {
  try {
    publishStockCategories((await fetchMyInventory())?.payload || []);
  } catch {
    // the drawer just keeps the last list; My Stock shows its own load errors
  }
}

export function useStockCategories() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
