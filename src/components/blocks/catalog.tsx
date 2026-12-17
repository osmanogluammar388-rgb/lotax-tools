import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Heart, LoaderCircle, SearchX, ShoppingCart, SlidersHorizontal, Star } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button, ButtonLink } from "../ui/button";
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

  return (
    <section id="urunler" className="border-y border-line bg-surface/50 py-16 md:py-20">
      <div className="container-x">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">Ürünler</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              Sizin için <span className="text-brand">seçtiklerimiz.</span>
            </h2>
            <p className="mt-2 text-sm text-body">{visible.length} ürün listeleniyor</p>
          </div>

          <label className="flex items-center gap-2 text-sm text-body">
            <SlidersHorizontal className="size-4 text-muted" />
            <span className="sr-only">Sıralama</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="h-10 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink outline-none focus:border-brand"
            >
              <option value="recommended">Önerilen sıralama</option>
              <option value="price-asc">Artan fiyat</option>
              <option value="price-desc">Azalan fiyat</option>
              <option value="rating">En yüksek puan</option>
            </select>
          </label>
        </div>

        <div className="mb-7 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setCategory(tab)}
              className={cn(
                "whitespace-nowrap rounded-lg border px-4 py-2 text-[13px] font-semibold transition-colors",
                category === tab
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-white text-body hover:border-brand hover:text-brand",
              )}
            >
              {categoryLabels[tab]}
            </button>
          ))}
        </div>

        {visible.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} />
            ))}
          </div>
        ) : (
          <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-20 text-center">
            <SearchX className="size-10 text-muted" />
            <h3 className="mt-4 text-lg font-bold text-ink">Ürün bulunamadı</h3>
            <p className="mt-2 text-sm text-body">Arama kelimesini veya kategoriyi değiştirmeyi deneyin.</p>
            <Button variant="outline" className="mt-5" onClick={() => { setQuery(""); setCategory("all"); }}>
              Filtreleri temizle
            </Button>
          </div>
        )}
      </div>

      {toast && (
        <div role="status" className="animate-toast-in fixed right-5 bottom-5 z-[60] flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-xl">
          <span className="grid size-8 place-items-center rounded-lg bg-success/10 text-success">
            <Check className="size-5" />
          </span>
          <div className="max-w-56">
            <p className="text-sm font-bold text-ink">Sepete eklendi</p>
            <p className="truncate text-xs text-muted">{toast}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product) => void;
}) {
  const [liked, setLiked] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const Icon = productIcon(product.icon);

  function handleAdd() {
    onAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  }

  return (
    <article className="surface-card group flex h-full flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg">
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

        {product.shopierUrl && (
          <ButtonLink
            variant="outline"
            size="sm"
            href={product.shopierUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 w-full"
          >
            Shopier'de öde
            <ExternalLink className="size-3.5" />
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
