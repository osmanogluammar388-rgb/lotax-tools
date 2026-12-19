import { useEffect, useMemo, useState } from "react";
import { Check, Heart, LoaderCircle, SearchX, ShoppingCart, SlidersHorizontal, Star } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { addToCart } from "../../lib/cart";
import { categoryLabels, formatPrice, productIcon, products, type CategoryKey, type Product } from "../../lib/products";
import { FILTER_EVENT, SEARCH_EVENT } from "../../lib/store";
import { cn } from "../../lib/utils";

const tabs: (CategoryKey | "all")[] = [
  "all",
  "elektrikli",
  "el",
  "baglanti",
  "boya",
  "olcum",
  "temizlik",
];

const iconTone: Record<CategoryKey, string> = {
  elektrikli: "bg-brand/10 text-brand",
  el: "bg-info/10 text-info",
  baglanti: "bg-success/10 text-success",
  boya: "bg-warning/10 text-warning",
  olcum: "bg-sale/10 text-sale",
  temizlik: "bg-carbon/10 text-carbon",
};

type Sort = "recommended" | "price-asc" | "price-desc" | "rating";

export function Catalog() {
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recommended");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    function onSearch(event: Event) {
      setQuery((event as CustomEvent<{ query: string }>).detail?.query ?? "");
    }
    function onFilter(event: Event) {
      const value = (event as CustomEvent<{ category: string }>).detail?.category;
      setCategory(tabs.includes(value as CategoryKey | "all") ? (value as CategoryKey | "all") : "all");
    }
    window.addEventListener(SEARCH_EVENT, onSearch);
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => {
      window.removeEventListener(SEARCH_EVENT, onSearch);
      window.removeEventListener(FILTER_EVENT, onFilter);
    };
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("tr-TR");
    const list = products.filter((product) => {
      const inCategory = category === "all" || product.category === category;
      const inSearch =
        !term ||
        `${product.brand} ${product.name}`.toLocaleLowerCase("tr-TR").includes(term);
      return inCategory && inSearch;
    });

    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [category, query, sort]);

  function handleAdd(product: Product) {
    addToCart(product);
    setToast(product.name);
    window.setTimeout(() => setToast(null), 2600);
  }

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // ... (yukarıdaki kodlar aynı kalıyor)

  return (
    <section id="urunler" className="border-y border-line bg-surface/50 py-16 md:py-20">
      <div className="container-x">
        {/* ... (başlık ve sekmeler aynı) */}
        
        {visible.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} onClick={() => setSelectedProduct(product)} />
            ))}
          </div>
        ) : (
          // ... (bulunamadı mesajı)
        )}
      </div>

      {/* Ürün Detay Modalı */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}>
          <article className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-extrabold text-ink">{selectedProduct.name}</h2>
              <button onClick={() => setSelectedProduct(null)} className="text-muted hover:text-ink">X</button>
            </div>
            <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-64 object-contain my-4" />
            <div className="text-sm text-body mt-4 max-h-60 overflow-y-auto">
              <h4 className="font-bold text-ink mb-1">Ürün Açıklaması:</h4>
              <p>{selectedProduct.description || "Açıklama bulunmuyor."}</p>
            </div>
            <div className="mt-6 flex justify-between items-center">
              <span className="text-2xl font-extrabold">₺{formatPrice(selectedProduct.price)}</span>
              <Button onClick={() => { handleAdd(selectedProduct); setSelectedProduct(null); }}>Sepete Ekle</Button>
            </div>
          </article>
        </div>
      )}

      {/* ... (toast mesajı) */}
    </section>
  );
}

function ProductCard({
  product,
  onAdd,
  onClick,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  onClick: () => void;
}) {
  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg cursor-pointer" onClick={onClick}>
      {/* ... (içerik aynı) */}
      <div className="relative grid h-48 place-items-center overflow-hidden bg-gradient-to-br from-white to-surface">
        <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:18px_18px]" />
        {product.badge && (
          <Badge tone={product.badge.tone} className="absolute top-3 left-3 rounded px-2.5 py-1.5">
            {product.badge.label}
          </Badge>
        )}
        <button
          type="button"
          aria-label="Favorilere ekle"
          aria-pressed={liked}
          onClick={() => setLiked((value) => !value)}
          className="absolute top-3 right-3 grid size-8 place-items-center rounded-lg bg-white text-muted shadow-sm transition-colors hover:text-sale"
        >
          <Heart className={cn("size-4", liked && "fill-sale text-sale")} />
        </button>
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="relative h-40 w-full rounded-xl object-contain transition-transform group-hover:scale-105"
          />
        ) : (
          <div className={cn("relative grid size-24 place-items-center rounded-2xl transition-transform group-hover:scale-105", iconTone[product.category])}>
            <Icon className="size-14" strokeWidth={1.3} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-extrabold tracking-[0.12em] text-muted">{product.brand}</p>
        <h3 className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-snug font-bold text-ink">
          {product.name}
        </h3>

        <div className="mt-3 flex items-center gap-1.5">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-muted">({product.reviews})</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold", product.stock === "in" ? "text-success" : "text-warning")}>
            <span className="size-1.5 rounded-full bg-current" />
            {product.stock === "in" ? "Stokta var" : "Son ürünler"}
          </span>
          {product.warranty && (
            <Badge tone="info" className="rounded px-1.5 py-0.5 font-medium">Resmî garanti</Badge>
          )}
        </div>

        <div className="mt-4 flex items-end gap-2 border-t border-line pt-4">
          {product.oldPrice && (
            <span className="text-xs text-muted line-through">₺{formatPrice(product.oldPrice)}</span>
          )}
          <span className="text-2xl font-extrabold tracking-tight text-ink">₺{formatPrice(product.price)}</span>
        </div>

        <Button
          className={cn(
            "mt-4 w-full transition-all duration-300",
            justAdded && "scale-[1.02] bg-success shadow-none hover:bg-success",
          )}
          onClick={handleAdd}
          disabled={justAdded}
        >
          {justAdded ? <Check className="size-4 animate-bounce" /> : <ShoppingCart className="size-4" />}
          {justAdded ? "Eklendi!" : "Sepete Ekle"}
        </Button>


      </div>
    </article>
  );
}
