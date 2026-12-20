import { Drill, Hammer, PaintBucket, PlugZap, Ruler, Wrench, type LucideIcon } from "lucide-react";
import { emitFilter, emitSearch } from "../../lib/store";
import data from "../../content/products.json";

const categoryConfig: { key: string; label: string; icon: LucideIcon; tone: string }[] = [
  { key: "elektrikli", label: "Elektrikli Aletler", icon: Drill, tone: "bg-brand/10 text-brand" },
  { key: "el", label: "El Aletleri", icon: Hammer, tone: "bg-info/10 text-info" },
  { key: "baglanti", label: "Bağlantı & Sabitleme", icon: Wrench, tone: "bg-success/10 text-success" },
  { key: "boya", label: "Boya & Kimyasal", icon: PaintBucket, tone: "bg-warning/10 text-warning" },
  { key: "olcum", label: "Ölçüm & Seviye", icon: Ruler, tone: "bg-sale/10 text-sale" },
  { key: "temizlik", label: "Temizlik & Bakım", icon: PlugZap, tone: "bg-carbon/10 text-carbon" },
];

export function Categories() {
  const categories = categoryConfig.map((cat) => ({
    ...cat,
    count: `${data.products.filter((p: { category: string }) => p.category === cat.key).length} ürün`,
  }));

  function select(key: string) {
    emitSearch("");
    emitFilter(key);
    document.querySelector("#urunler")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section id="kategoriler" className="container-x py-16 md:py-20">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">Kategoriler</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
            Aradığınız her şey <span className="text-brand">bir tık uzağınızda.</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => select("all")}
          className="text-sm font-semibold text-brand hover:text-brand-dark"
        >
          Tüm kategoriler →
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(({ key, label, count, icon: Icon, tone }) => (
          <button
            key={key}
            type="button"
            onClick={() => select(key)}
            className="surface-card group flex items-center gap-4 rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-lg"
          >
            <span className={`grid size-14 shrink-0 place-items-center rounded-xl ${tone}`}>
              <Icon className="size-7" strokeWidth={1.7} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-ink group-hover:text-brand">{label}</span>
              <span className="mt-1 block text-xs text-muted">{count}</span>
            </span>
            <span className="text-lg text-line transition-transform group-hover:translate-x-1 group-hover:text-brand">→</span>
          </button>
        ))}
      </div>
    </section>
  );
}