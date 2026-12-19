/** @jsxImportSource react */
import { useEffect, useMemo, useState } from "react";
import { Check, Heart, LoaderCircle, SearchX, ShoppingCart, SlidersHorizontal, Star, X } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { addToCart } from "../../lib/cart";
import { categoryLabels, formatPrice, productIcon, products, type CategoryKey, type Product } from "../../lib/products";
import { FILTER_EVENT, SEARCH_EVENT } from "../../lib/store";
import { cn } from "../../lib/utils";

const tabs: (CategoryKey | "all")[] = ["all", "elektrikli", "el", "baglanti", "boya", "olcum", "temizlik"];

const iconTone: Record<CategoryKey, string> = {
  elektrikli: "bg-brand/10 text-brand",
  el: "bg-info/10 text-info",
  baglanti: "bg-success/10 text-success",
  boya: "bg-warning/10 text-warning",
  olcum: "bg-sale/10 text-sale",
  temizlik: "bg-carbon/10 text-carbon",
};

export function Catalog() {
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"recommended" | "price-asc" | "price-desc" | "rating">("recommended");
  const [toast, setToast] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    function onSearch(event: Event) { setQuery((event as CustomEvent<{ query: string }>).detail?.query ?? ""); }
    function onFilter(event: Event) {
      const value = (event as CustomEvent<{ category: string }>).detail?.category;
      setCategory(tabs.includes(value as CategoryKey | "all") ? (value as CategoryKey | "all") : "all");
    }
    window.addEventListener(SEARCH_EVENT, onSearch);
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => { window.removeEventListener(SEARCH_EVENT, onSearch); window.removeEventListener(FILTER_EVENT, onFilter); };
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("tr-TR");
    return products.filter((p) => (category === "all" || p.category === category) && (!term || `${p.brand} ${p.name}`.toLocaleLowerCase("tr-TR").includes(term)));
  }, [category, query]);

  function handleAdd(product: Product) { addToCart(product); setToast(product.name); window.setTimeout(() => setToast(null), 2600); }

  return (
    <section id="urunler" className="border-y border-line bg-surface/50 py-16 md:py-20">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">Ürünler</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              Sizin için <span className="text-brand">seçtiklerimiz.</span>
            </h2>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => (
            <article key={product.id} className="surface-card group flex h-full flex-col overflow-hidden rounded-2xl p-4 transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg">
              <div className="cursor-pointer" onClick={() => setSelectedProduct(product)}>
                <img src={product.image} alt={product.name} className="h-40 w-full object-contain" />
                <p className="text-[10px] font-bold text-muted uppercase mt-3">{product.brand}</p>
                <h3 className="text-sm font-bold text-ink mt-1 line-clamp-2">{product.name}</h3>
                <p className="mt-2 text-lg font-extrabold text-ink">₺{formatPrice(product.price)}</p>
              </div>
              <Button className="mt-4 w-full" onClick={() => handleAdd(product)}>
                <ShoppingCart className="size-4 mr-2" /> Sepete Ekle
              </Button>
            </article>
          ))}
        </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white p-8 rounded-2xl max-w-lg w-full relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4"><X /></button>
            <img src={selectedProduct.image} className="w-full h-64 object-contain" />
            <h2 className="text-2xl font-bold mt-4">{selectedProduct.name}</h2>
            <p className="mt-2 text-body">{selectedProduct.description || "Açıklama mevcut değil."}</p>
            <div className="mt-6 flex justify-between items-center">
              <span className="text-2xl font-bold">₺{formatPrice(selectedProduct.price)}</span>
              <Button onClick={() => { handleAdd(selectedProduct); setSelectedProduct(null); }}>Sepete Ekle</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
