import { useEffect, useState } from "react";
import { Menu, Search, ShoppingCart, Truck, X } from "lucide-react";
import { ButtonLink } from "../ui/button";
import { ThemeToggle } from "../ui/theme-toggle";
import { cartCount, useCart } from "../../lib/cart";
import { siteSettings } from "../../lib/coupons";
import { emitCartOpen, emitSearch } from "../../lib/store";

const nav = [
  { label: "Elektrikli Aletler", cat: "elektrikli" },
  { label: "El Aletleri", cat: "el" },
  { label: "Bağlantı & Sabitleme", cat: "baglanti" },
  { label: "Boya & Kimyasal", cat: "boya" },
  { label: "Temizlik & Bakım", cat: "temizlik" },
  { label: "Kampanyalar", href: "#kampanyalar" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const items = useCart();
  const count = cartCount(items);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    emitSearch(query);
    document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/85">
      <div className="bg-carbon text-white">
        <div className="container-x flex h-10 items-center justify-between gap-4 text-[11px] tracking-wide sm:text-xs">
          <div className="flex items-center gap-2 text-zinc-300">
            <Truck className="size-4 text-brand" aria-hidden="true" />
            <span>{siteSettings.announcement}</span>
          </div>
          <a href="#kampanyalar" className="hidden font-medium text-brand hover:text-white sm:inline">
            Kampanyaları gör →
          </a>
        </div>
      </div>

      <div className="border-b border-line bg-canvas">
        <div className="container-x flex h-[72px] items-center gap-4 lg:gap-8">
          <a href="#" className="flex shrink-0 items-center gap-1 font-extrabold tracking-tight" aria-label="Lotax ana sayfa">
            <span className="grid size-9 place-items-center rounded-lg bg-brand text-lg text-white">L</span>
            <span className="text-[1.7rem] leading-none text-ink">
              lotax<span className="text-brand">.tools</span>
            </span>
          </a>

          <form onSubmit={submitSearch} className="hidden max-w-xl flex-1 items-center md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="search"
                placeholder="Ürün, marka veya kategori ara..."
                className="h-11 w-full rounded-l-lg border border-r-0 border-line bg-surface pr-4 pl-10 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:bg-canvas"
              />
            </div>
            <button type="submit" className="inline-flex h-11 items-center rounded-r-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark">
              Ara
            </button>
          </form>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => emitCartOpen()}
              className="relative inline-flex h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              aria-label={`Sepet, ${count} ürün`}
            >
              <ShoppingCart className="size-5" />
              <span className="hidden sm:inline">Sepet</span>
              {count > 0 && (
                <span className="absolute -top-2 -right-2 grid min-w-5 place-items-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-bold leading-none text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>
            <ButtonLink href="#urunler" className="hidden lg:inline-flex" onClick={(e) => { e.preventDefault(); emitSearch(query); document.querySelector('#urunler')?.scrollIntoView({behavior:'smooth'}); }}>
              Ürünleri Keşfet
            </ButtonLink>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-lg border border-line text-ink md:hidden"
              aria-label="Menüyü aç"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-line md:block" aria-label="Ana menü">
          <ul className="container-x flex items-center gap-7 text-sm font-medium text-body">
            {nav.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href ?? "#urunler"}
                  onClick={(e) => {
                    if (item.cat) {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent("lotax:filter", { detail: { category: item.cat } }));
                      window.dispatchEvent(new CustomEvent("lotax:search", { detail: { query: "" } }));
                      document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  className="inline-block border-b-2 border-transparent py-3 transition-colors hover:border-brand hover:text-brand"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {open && (
        <div className="border-b border-line bg-canvas px-5 py-4 md:hidden">
          <form onSubmit={submitSearch} className="mb-4 flex">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Ürün ara..."
              className="h-11 w-full rounded-l-lg border border-r-0 border-line bg-surface px-4 text-sm outline-none focus:border-brand"
            />
            <button type="submit" className="h-11 rounded-r-lg bg-brand px-4 text-sm font-semibold text-white">Ara</button>
          </form>
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href ?? "#urunler"}
                  className="block border-b border-line py-3 text-sm font-medium text-body last:border-0"
                  onClick={(e) => {
                    if (item.cat) {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent("lotax:filter", { detail: { category: item.cat } }));
                      window.dispatchEvent(new CustomEvent("lotax:search", { detail: { query: "" } }));
                    }
                    setOpen(false);
                    document.querySelector(item.href ?? "#urunler")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}