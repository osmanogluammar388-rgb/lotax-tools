import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Heart, SearchX, ShoppingCart, Star, X } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { addToCart } from "../../lib/cart";
import { categoryLabels, formatPrice, productIcon, products, type CategoryKey, type Product } from "../../lib/products";
import { emitFilter, emitSearch, FILTER_EVENT, SEARCH_EVENT } from "../../lib/store";
import { cn } from "../../lib/utils";

const tabs: (CategoryKey | "all")[] = [
  "all",
  "elektrikli",
  "akulu",
  "el-aletleri",
  "tornavida",
  "boyaci",
  "alci-siva",
  "yapi-kimyasal",
  "oto-bakim",
  "temizlik",
  "seramik-kesme",
];

const iconTone: Record<CategoryKey, string> = {
  elektrikli: "bg-brand/10 text-brand",
  akulu: "bg-emerald-500/10 text-emerald-600",
  "el-aletleri": "bg-info/10 text-info",
  tornavida: "bg-cyan-500/10 text-cyan-600",
  boyaci: "bg-warning/10 text-warning",
  "alci-siva": "bg-amber-500/10 text-amber-600",
  "yapi-kimyasal": "bg-violet-500/10 text-violet-600",
  "oto-bakim": "bg-sky-500/10 text-sky-600",
  temizlik: "bg-zinc-500/10 text-body",
  "seramik-kesme": "bg-rose-500/10 text-rose-600",
};

type Sort = "recommended" | "price-asc" | "price-desc" | "rating";

export function Catalog() {
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recommended");
  const [toast, setToast] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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

  useEffect(() => {
    if (!selectedProduct) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelectedProduct(null); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [selectedProduct]);

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("tr-TR");
    const list = products.filter((product) => {
      const inCategory = category === "all" || product.category === category;
      const inSearch = !term || `${product.brand} ${product.name} ${product.description ?? ""}`.toLocaleLowerCase("tr-TR").includes(term);
      return inCategory && inSearch;
    });
    if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    return list;
  }, [category, query, sort]);

  function handleAdd(product: Product) {
    addToCart(product);
    setToast(product.name);
    window.setTimeout(() => setToast((current) => (current === product.name ? null : current)), 2200);
  }

  return (
    <section id="urunler" className="border-y border-line bg-surface/50 py-16 md:py-20">
      <div className="container-x">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">ÃœrÃ¼n kataloÄŸu</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              GÃ¼Ã§lÃ¼ ekipman, <span className="text-brand">doÄŸru fiyat.</span>
            </h2>
            <p className="mt-2 text-sm text-body">{visible.length} Ã¼rÃ¼n listeleniyor.</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-body">
            <span className="shrink-0 font-medium">SÄ±rala:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-brand"
            >
              <option value="recommended">Ã–nerilen</option>
              <option value="price-asc">Fiyat: artan</option>
              <option value="price-desc">Fiyat: azalan</option>
              <option value="rating">Puana gÃ¶re</option>
            </select>
          </label>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={cn(
                "shrink-0 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors",
                category === key ? "border-brand bg-brand text-white" : "border-line bg-canvas text-body hover:border-brand hover:text-brand",
              )}
            >
              {categoryLabels[key]}
            </button>
          ))}
        </div>

        {visible.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} onOpen={() => setSelectedProduct(product)} />
            ))}
          </div>
        ) : (
          <div className="mt-12 flex flex-col items-center rounded-2xl border border-dashed border-line bg-canvas px-6 py-16 text-center">
            <SearchX className="size-10 text-muted" />
            <p className="mt-4 font-semibold text-ink">SonuÃ§ bulunamadÄ±</p>
            <p className="mt-1 text-sm text-body">FarklÄ± bir arama terimi veya kategori deneyin.</p>
            <Button variant="outline" className="mt-5" onClick={() => { setCategory("all"); setQuery(""); emitSearch(""); emitFilter("all"); }}>
              Filtreleri temizle
            </Button>
          </div>
        )}
      </div>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={handleAdd} />
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-[80] w-[min(92vw,26rem)] -translate-x-1/2" aria-live="polite">
          <div className="animate-toast-in flex items-center gap-3 rounded-xl bg-carbon px-4 py-3 text-sm text-white shadow-2xl">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-white"><Check className="size-4" /></span>
            <span className="min-w-0 flex-1 truncate"><span className="font-semibold">Sepete eklendi:</span> {toast}</span>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductCard({ product, onAdd, onOpen }: { product: Product; onAdd: (product: Product) => void; onOpen: () => void; }) {
  const Icon = productIcon(product.icon);
  const [liked, setLiked] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  function handleAdd(e: React.MouseEvent) {
    e.stopPropagation();
    if (justAdded) return;
    onAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
  }

  return (
    <article
      className="surface-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-lg"
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
      tabIndex={0}
      role="button"
      aria-label={`${product.name} detayÄ±nÄ± aÃ§`}
    >
      <div className="relative grid h-64 place-items-center overflow-hidden bg-gradient-to-br from-canvas to-surface p-3 sm:h-72">
        <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:18px_18px]" />
        {product.badge && <Badge tone={product.badge.tone} className="absolute top-3 left-3 z-10 rounded px-2.5 py-1.5">{product.badge.label}</Badge>}
        <button
          type="button"
          aria-label="Favorilere ekle"
          aria-pressed={liked}
          onClick={(e) => { e.stopPropagation(); setLiked((v) => !v); }}
          className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-lg bg-canvas text-muted shadow-sm transition-colors hover:text-sale"
        >
          <Heart className={cn("size-4", liked && "fill-sale text-sale")} />
        </button>
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" className="relative h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className={cn("relative grid size-24 place-items-center rounded-2xl transition-transform group-hover:scale-105", iconTone[product.category])}>
            <Icon className="size-14" strokeWidth={1.3} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-extrabold tracking-[0.12em] text-muted">{product.brand}</p>
        <h3 className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-snug font-bold text-ink">{product.name}</h3>
        <div className="mt-3 flex items-center gap-1.5">
          <Star className="size-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-muted">({product.reviews})</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold", product.stock === "in" ? "text-success" : "text-warning")}>
            <span className="size-1.5 rounded-full bg-current" />
            {product.stock === "in" ? "Stokta var" : "Son Ã¼rÃ¼nler"}
          </span>
          {product.warranty && <Badge tone="info" className="rounded px-1.5 py-0.5 font-medium">ResmÃ® garanti</Badge>}
        </div>
        <div className="mt-4 flex items-end gap-2 border-t border-line pt-4">
          {product.oldPrice && <span className="text-xs text-muted line-through">â‚º{formatPrice(product.oldPrice)}</span>}
          <span className="text-2xl font-extrabold tracking-tight text-ink">â‚º{formatPrice(product.price)}</span>
        </div>
        <Button className={cn("mt-4 w-full transition-all duration-300", justAdded && "scale-[1.02] bg-success shadow-none hover:bg-success")} onClick={handleAdd} disabled={justAdded}>
          {justAdded ? <Check className="size-4 animate-bounce" /> : <ShoppingCart className="size-4" />}
          {justAdded ? "Eklendi!" : "Sepete Ekle"}
        </Button>
      </div>
    </article>
  );
}

function ProductModal({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (p: Product) => void; }) {
  const Icon = productIcon(product.icon);
  const [desc, setDesc] = useState<string>(product.description || "");
  const [loading, setLoading] = useState(false);
  const [descError, setDescError] = useState("");

  useEffect(() => {
    if (product.description) { setDesc(product.description); return; }
    if (!product.shopierUrl) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/product-description?url=${encodeURIComponent(product.shopierUrl)}`)
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error((data as { error?: string }).error || "AÃ§Ä±klama alÄ±namadÄ±");
        return data as { description?: string };
      })
      .then((data) => { if (!cancelled) setDesc(data.description || "Bu Ã¼rÃ¼n iÃ§in aÃ§Ä±klama bulunamadÄ±."); })
      .catch((e) => { if (!cancelled) setDescError(e instanceof Error ? e.message : "AÃ§Ä±klama yÃ¼klenemedi."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [product.description, product.shopierUrl]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={product.name}>
      <article className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-canvas shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas/95 px-5 py-4 backdrop-blur">
          <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">{categoryLabels[product.category]}</p>
          <button onClick={onClose} aria-label="Kapat" className="grid size-9 place-items-center rounded-lg border border-line text-body hover:text-ink"><X className="size-5" /></button>
        </div>
        <div className="grid gap-6 p-5 md:grid-cols-2 md:p-7">
          <div className="grid min-h-[320px] place-items-center overflow-hidden rounded-2xl bg-surface p-3">
            {product.image ? (
              <img src={product.image} alt={product.name} className="max-h-[420px] w-full object-contain" />
            ) : (
              <div className={cn("grid size-32 place-items-center rounded-3xl", iconTone[product.category])}><Icon className="size-20" strokeWidth={1.2} /></div>
            )}
          </div>
          <div className="flex flex-col">
            <p className="text-xs font-extrabold tracking-[0.12em] text-brand">{product.brand}</p>
            <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-ink">{product.name}</h2>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-1 text-amber-400"><Star className="size-4 fill-current" /><span className="text-sm font-semibold text-ink">{product.rating.toFixed(1)}</span></div>
              <span className="text-sm text-muted">({product.reviews} deÄŸerlendirme)</span>
              <span className={cn("ml-auto inline-flex items-center gap-1.5 text-xs font-semibold", product.stock === "in" ? "text-success" : "text-warning")}>
                <span className="size-1.5 rounded-full bg-current" />{product.stock === "in" ? "Stokta var" : "Son Ã¼rÃ¼nler"}
              </span>
            </div>
            <div className="mt-5 flex items-end gap-3">
              {product.oldPrice && <span className="text-base text-muted line-through">â‚º{formatPrice(product.oldPrice)}</span>}
              <span className="text-3xl font-extrabold tracking-tight text-ink">â‚º{formatPrice(product.price)}</span>
            </div>

            <div className="mt-5 rounded-xl border border-line bg-surface/50 p-4">
              <p className="text-xs font-bold tracking-wide text-ink uppercase">ÃœrÃ¼n aÃ§Ä±klamasÄ±</p>
              {loading ? (
                <p className="mt-2 text-sm text-muted">AÃ§Ä±klama Shopier'dan yÃ¼kleniyor...</p>
              ) : descError ? (
                <p className="mt-2 text-sm text-sale">{descError}</p>
              ) : (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-body">{desc || "Bu Ã¼rÃ¼n iÃ§in aÃ§Ä±klama henÃ¼z eklenmemiÅŸ."}</p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button className="flex-1" size="lg" onClick={() => { onAdd(product); onClose(); }}>
                <ShoppingCart className="size-4" /> Sepete Ekle
              </Button>
              {product.shopierUrl && (
                <a href={product.shopierUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line px-5 text-sm font-semibold text-ink hover:border-brand hover:text-brand">
                  Shopier'da gÃ¶r <ExternalLink className="size-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
