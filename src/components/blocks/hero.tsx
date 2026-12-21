import { ArrowRight, BadgeCheck, Drill, Hammer, ShoppingCart, Star, Truck, Wrench } from "lucide-react";
import { Badge } from "../ui/badge";
import { ButtonLink } from "../ui/button";

export function Hero() {
  return (
    <section id="ust" className="relative overflow-hidden border-b border-line bg-gradient-to-b from-peach via-canvas to-canvas">
      <div aria-hidden="true" className="absolute -top-40 -right-32 size-[520px] rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-0 left-1/4 h-32 w-[600px] rounded-full bg-surface blur-3xl" />

      <div className="container-x relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <Badge tone="brand" dot className="px-3 py-1.5 text-[11px] tracking-wide uppercase">
            Profesyonel hırdavat, tek adres
          </Badge>

          <h1 className="mt-6 text-balance text-4xl leading-[1.1] font-extrabold tracking-[-0.04em] text-ink sm:text-5xl lg:text-6xl">
            İşinizi güçlendiren <span className="text-brand">araçlar.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-body md:text-lg">
            Elektrikli aletlerden el aletlerine, bağlantı malzemelerinden boyaya kadar
            binlerce ürünü resmî garantiyle, hızlı kargoyla kapınızda.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#urunler" size="lg">
              Ürünleri keşfet <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="#kampanyalar" variant="outline" size="lg">
              Kampanyaları gör
            </ButtonLink>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-6 text-[13px] text-body">
            <span className="flex items-center gap-2">
              <Truck className="size-4 text-brand" /> 1.500 TL üzeri ücretsiz kargo
            </span>
            <span className="flex items-center gap-2">
              <BadgeCheck className="size-4 text-brand" /> Resmî distribütör garantisi
            </span>
            <span className="flex items-center gap-2">
              <Wrench className="size-4 text-brand" /> 12.000+ ürün çeşidi
            </span>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden="true" className="absolute -inset-4 rounded-[36px] bg-brand/15 blur-2xl" />
          <div className="relative overflow-hidden rounded-[28px] border border-carbon bg-carbon p-7 text-white shadow-2xl md:p-9">
            <div aria-hidden="true" className="absolute -top-24 -right-20 size-64 rounded-full bg-brand/25 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">Haftanın ürünü</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">Bosch GSR 18V-55</h2>
                <p className="mt-1 text-sm text-zinc-400">Akülü Matkap / Tornavida Seti</p>
              </div>
              <Badge tone="sale" className="rounded-full px-3 py-1.5">%19 İNDİRİM</Badge>
            </div>

            <div className="relative my-10 grid place-items-center">
              <div className="absolute size-52 rounded-full border border-white/10 md:size-64" />
              <div className="absolute size-36 rounded-full bg-brand/20 blur-xl" />
              <div className="animate-float-slow grid size-32 place-items-center rounded-3xl bg-brand shadow-brand md:size-40">
                <Drill className="size-20 text-white md:size-24" strokeWidth={1.4} />
              </div>
            </div>

            <div className="relative flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-xs text-zinc-400">
                  <span className="line-through">₺7.999</span>
                </p>
                <p className="text-3xl font-extrabold tracking-tight">₺6.499</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" /> 4.8 · 214 değerlendirme
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="grid size-10 place-items-center rounded-lg bg-white/10 text-zinc-300"><Hammer className="size-5" /></span>
                <span className="grid size-10 place-items-center rounded-lg bg-white/10 text-zinc-300"><Wrench className="size-5" /></span>
                <ButtonLink href="#urunler" size="icon" aria-label="Sepete ekle" className="size-11 rounded-lg">
                  <ShoppingCart className="size-5" />
                </ButtonLink>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-xl border border-line bg-canvas px-4 py-3 shadow-lg sm:flex">
            <span className="grid size-9 place-items-center rounded-lg bg-success/10 text-success">
              <Truck className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-ink">Bugün kargo</p>
              <p className="text-[11px] text-muted">17:00'ye kadar siparişler</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
