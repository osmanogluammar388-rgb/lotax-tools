/** Header ↔ katalog arasındaki arama/filtre olay köprüsü. */
export const SEARCH_EVENT = "lotax:search";
export const FILTER_EVENT = "lotax:filter";
export const CART_OPEN_EVENT = "lotax:cart-open";

export function emitCartOpen() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CART_OPEN_EVENT));
}

export function emitSearch(query: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: { query } }));
}

export function emitFilter(category: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FILTER_EVENT, { detail: { category } }));
}
