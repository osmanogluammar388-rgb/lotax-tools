import { Battery, CarFront, Drill, Grid2X2, Hammer, PaintBucket, PlugZap, Ruler, Scissors, Wrench, type LucideIcon } from "lucide-react";
import { emitFilter, emitSearch } from "../../lib/store";
import data from "../../content/products.json";

const categoryConfig: { key: string; label: string; icon: LucideIcon; tone: string }[] = [
  { key: "elektrikli", label: "Elektrikli El Aletleri", icon: Drill, tone: "bg-brand/10 text-brand" },
  { key: "akulu", label: "Akülü El Aletleri", icon: Battery, tone: "bg-emerald-500/10 text-emerald-600" },
  { key: "el-aletleri", label: "El Aletleri", icon: Hammer, tone: "bg-info/10 text-info" },
  { key: "tornavida", label: "Tornavida Çeşitleri", icon: Wrench, tone: "bg-cyan-500/10 text-cyan-600" },
  { key: "boyaci", label: "Boyacı El Aletleri", icon: PaintBucket, tone: "bg-warning/10 text-warning" },
  { key: "alci-siva", label: "Alçı ve Sıvacı El Aletleri", icon: Ruler, tone: "bg-amber-500/10 text-amber-600" },
  { key: "yapi-kimyasal", label: "Yapı Kimyasalları", icon: PlugZap, tone: "bg-violet-500/10 text-violet-600" },
  { key: "oto-bakim", label: "Oto Bakım ve Temizlik", icon: CarFront, tone: "bg-sky-500/10 text-sky-600" },
  { key: "temizlik", label: "Temizlik Ekipmanları", icon: Scissors, tone: "bg-zinc-500/10 text-body" },
  { key: "seramik-kesme", label: "Seramik Kesme Makineleri", icon: Grid2X2, tone: "bg-rose-500/10 text-rose-600" },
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
