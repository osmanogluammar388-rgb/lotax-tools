import { useSyncExternalStore } from "react";
import type { CategoryKey } from "./products";

export interface CartItem {
  id: number;
  brand: string;
  name: string;
  price: number;
  category: CategoryKey;
  icon: string;
  image?: string;
  quantity: number;
}

const STORAGE_KEY = "lotax:cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

let items: CartItem[] = [];
let loaded = false;

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        items = parsed.filter(
          (item): item is CartItem =>
            typeof item?.id === "number" && typeof item?.price === "number" && typeof item?.quantity === "number",
        );
      }
    }
  } catch {
    items = [];
  }
}

function commit() {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  ensureLoaded();
  return items;
}

function getServerSnapshot() {
  return EMPTY;
}

/** Header ve Cart Drawer aynı sepeti bu hook üzerinden okur. */
export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addToCart(product: Omit<CartItem, "quantity">, quantity = 1) {
  ensureLoaded();
  const existing = items.find((item) => item.id === product.id);
  if (existing) {
    items = items.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
    );
  } else {
    items = [...items, { ...product, quantity }];
  }
  commit();
}

export function updateQuantity(id: number, quantity: number) {
  ensureLoaded();
  if (quantity <= 0) {
    removeFromCart(id);
    return;
  }
  items = items.map((item) => (item.id === id ? { ...item, quantity } : item));
  commit();
}

export function removeFromCart(id: number) {
  ensureLoaded();
  items = items.filter((item) => item.id !== id);
  commit();
}

export function clearCart() {
  items = [];
  commit();
}

export function cartCount(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
