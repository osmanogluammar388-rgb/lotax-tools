// Kanka bu dosyanın tamamını GitHub'daki catalog.tsx ile değiştir:
import { useEffect, useMemo, useState } from "react";
import { Check, Heart, LoaderCircle, SearchX, ShoppingCart, SlidersHorizontal, Star } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { addToCart } from "../../lib/cart";
import { categoryLabels, formatPrice, productIcon, products, type CategoryKey, type Product } from "../../lib/products";
import { FILTER_EVENT, SEARCH_EVENT } from "../../lib/store";
import { cn } from "../../lib/utils";

const tabs: (CategoryKey | "all")[] = ["all", "elektrikli", "el", "baglanti", "boya", "olcum", "temizlik"];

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
    <section id="urunler" className="py-16">
      <div className="container-x">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product) => (
            <article key={product.id} className="border p-4 rounded-xl cursor-pointer hover:shadow-lg" onClick={() => setSelectedProduct(product)}>
              <img src={product.image} className="h-40 w-full object-contain" />
              <h3 className="mt-2 font-bold">{product.name}</h3>
              <p className="font-extrabold mt-1">₺{formatPrice(product.price)}</p>
            </article>
          ))}
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelectedProduct(null)}>
          <div className="bg-white p-8 rounded-2xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold">{selectedProduct.name}</h2>
            <p className="mt-4 text-body">{selectedProduct.description || "Açıklama yok."}</p>
            <Button className="mt-6 w-full" onClick={() => { handleAdd(selectedProduct); setSelectedProduct(null); }}>Sepete Ekle</Button>
          </div>
        </div>
      )}
    </section>
  );
}
