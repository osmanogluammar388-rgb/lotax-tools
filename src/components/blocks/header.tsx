import { Menu, X, ShoppingCart, Search, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { emitFilter, emitSearch } from "../../lib/store";
import { cn } from "../../lib/utils";

const nav = [
  { label: "Elektrikli", cat: "elektrikli" },
  { label: "Akülü", cat: "akulu" },
  { label: "El Aletleri", cat: "el-aletleri" },
  { label: "Tornavida", cat: "tornavida" },
  { label: "Boyacı", cat: "boyaci" },
  { label: "Temizlik", cat: "temizlik" },
  { label: "Kampanyalar", href: "#kampanyalar" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("lotax-theme", next ? "dark" : "light");
  }

  function select(cat: string) {
    emitSearch("");
    emitFilter(cat);
    setOpen(false);
    document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
  }

  function search(e: React.FormEvent) {
    e.preventDefault();
    emitSearch(query);
    document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-4">
        <a href="#ust" className="flex shrink-0 items-center gap-2 text-lg font-black tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">L</span>
          Lotax<span className="text-brand">Tools</span>
        </a>

        <nav className="ml-6 hidden flex-1 items-center gap-5 lg:flex">
          {nav.map((item) =>
            item.cat ? (
              <button key={item.cat} type="button" onClick={() => select(item.cat!)} className="text-sm font-semibold text-body transition-colors hover:text-brand">
                {item.label}
              </button>
            ) : (
              <a key={item.href} href={item.href} className="text-sm font-semibold text-body transition-colors hover:text-brand">
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <form onSubmit={search} className="hidden items-center rounded-lg border border-line bg-surface md:flex">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ürün ara..."
              aria-label="Ürün ara"
              className="h-9 w-36 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted xl:w-48"
            />
            <button type="submit" aria-label="Ara" className="px-3 text-muted hover:text-brand"><Search className="size-4" /></button>
          </form>
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Açık tema" : "Koyu tema"} className="grid size-9 place-items-center rounded-lg border border-line bg-surface text-body transition-colors hover:text-brand">
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <a href="#sepet" aria-label="Sepet" className="grid size-9 place-items-center rounded-lg border border-line bg-surface text-body transition-colors hover:text-brand"><ShoppingCart className="size-4" /></a>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menü" className="grid size-9 place-items-center rounded-lg border border-line bg-surface text-body lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-canvas px-5 py-3 lg:hidden">
          <form onSubmit={search} className="mb-3 flex items-center rounded-lg border border-line bg-surface">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ürün ara..." className="h-10 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted" />
            <button type="submit" className="px-3 text-muted"><Search className="size-4" /></button>
          </form>
          <div className="grid gap-1">
            {nav.map((item) =>
              item.cat ? (
                <button key={item.cat} type="button" onClick={() => select(item.cat!)} className={cn("rounded-lg px-3 py-2 text-left text-sm font-semibold text-body hover:bg-surface hover:text-brand")}>
                  {item.label}
                </button>
              ) : (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-body hover:bg-surface hover:text-brand">
                  {item.label}
                </a>
              ),
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
