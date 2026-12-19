import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingCart, Truck, X } from "lucide-react";
import { ButtonLink } from "../ui/button";
import { ThemeToggle } from "../ui/theme-toggle";
import { cartCount, useCart } from "../../lib/cart";
import { siteSettings } from "../../lib/coupons";
import { emitCartOpen, emitFilter, emitSearch } from "../../lib/store";
import { cn } from "../../lib/utils";

const categories = [
  { key: "elektrikli", label: "Elektrikli Aletler" },
  { key: "el", label: "El Aletleri" },
  { key: "baglanti", label: "Bağlantı & Sabitleme" },
  { key: "boya", label: "Boya" },
  { key: "olcum", label: "Ölçüm" },
  { key: "temizlik", label: "Temizlik" },
];

export function Header() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const cartItems = useCart();
  const count = cartCount(cartItems);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      setBump(true);
      const timer = window.setTimeout(() => setBump(false), 450);
      prevCount.current = count;
      return () => window.clearTimeout(timer);
    }
    prevCount.current = count;
  }, [count]);

  function chooseCategory(key: string) {
    emitSearch("");
    setQuery("");
    emitFilter(key);
    setOpen(false);
    document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <div className="bg-carbon text-white">
        <div className="container-x flex h-9 items-center justify-between text-[11px]">
          <p className="flex items-center gap-2 text-zinc-300">
            <Truck className="size-3.5 text-brand" />
            {siteSettings.announcement}
          </p>
          <p className="hidden text-zinc-400 sm:block">Türkiye geneli hızlı teslimat · Resmî distribütör garantisi</p>
          <a href="#kampanyalar" className="font-semibold text-brand hover:text-orange-300">
            Kampanyaları gör →
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-18 items-center gap-5">
          <a href="#ust" className="flex shrink-0 items-center gap-2" aria-label="Lotax Tools ana sayfa">
            <span className="grid size-9 place-items-center rounded-lg bg-brand text-lg font-black text-white shadow-brand">
              L
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              lotax<span className="text-brand">.tools</span>
            </span>
          </a>

          <nav className="hidden items-center gap-5 lg:flex">
            {categories.slice(0, 4).map((category) => (
              <button
                key={category.key}
                type="button"
                onClick={() => chooseCategory(category.key)}
                className="text-[13px] font-medium text-body transition-colors hover:text-brand"
              >
                {category.label}
              </button>
            ))}
            <a href="#kampanyalar" className="text-[13px] font-medium text-body transition-colors hover:text-brand">
              Kampanyalar
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <label className="relative hidden md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  emitSearch(event.target.value);
                }}
                placeholder="Ürün veya marka ara..."
                aria-label="Ürün ara"
                className="h-10 w-52 rounded-lg border border-line bg-surface pr-3 pl-9 text-[13px] text-ink outline-none transition-colors placeholder:text-muted focus:border-brand focus:bg-white xl:w-64"
              />
            </label>

            <button
              type="button"
              onClick={emitCartOpen}
              aria-label={`Sepet, ${count} ürün`}
              className={cn(
                "relative grid size-10 place-items-center rounded-lg border border-line text-ink transition-all hover:border-brand hover:text-brand",
                bump && "scale-110 border-brand text-brand shadow-brand",
              )}
            >
              <ShoppingCart className={cn("size-5 transition-transform duration-300", bump && "-rotate-12 scale-110")} />
              {count > 0 && (
                <span
                  className={cn(
                    "absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white transition-transform",
                    bump && "animate-bounce",
                  )}
                >
                  {count}
                </span>
              )}
            </button>
            
            <ThemeToggle />

            <ButtonLink href="#urunler" size="sm" className="hidden sm:inline-flex">
              Ürünleri Keşfet
            </ButtonLink>

            <button
              type="button"
              aria-label="Menüyü aç/kapat"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="grid size-10 place-items-center rounded-lg border border-line text-ink lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-line bg-white px-5 py-4 lg:hidden">
            <label className="relative mb-3 block md:hidden">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  emitSearch(event.target.value);
                }}
                placeholder="Ürün veya marka ara..."
                aria-label="Ürün ara"
                className="h-11 w-full rounded-lg border border-line bg-surface pr-3 pl-9 text-sm outline-none focus:border-brand focus:bg-white"
              />
            </label>
            <div className="flex flex-col gap-1">
              {categories.map((category) => (
                <button
                  key={category.key}
                  type="button"
                  onClick={() => chooseCategory(category.key)}
                  className="rounded-lg px-3 py-2.5 text-left text-sm text-body hover:bg-surface hover:text-brand"
                >
                  {category.label}
                </button>
              ))}
              <a href="#kampanyalar" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-body hover:bg-surface hover:text-brand">
                Kampanyalar
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
