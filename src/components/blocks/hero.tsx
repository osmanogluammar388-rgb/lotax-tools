import { ArrowRight, BadgeCheck, ShoppingCart, Star, Truck } from "lucide-react";
import { Badge } from "../ui/badge";
import { ButtonLink } from "../ui/button";
import { formatPrice, products } from "../../lib/products";

const featured = products.find((product) => product.featured) ?? products[0];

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
            Elektrikli aletlerden el aletlerine, bağlantı malzemelerinden boya ve temizlik ürünlerine kadar ihtiyacınız olan her şey Lotax Tools’ta.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#urunler" size="lg">
              Ürünleri keşfet <ArrowRight className="size-4" />
            </ButtonLink>
            <a href="#kategoriler" className="inline-flex h-12 items-center justify-center rounded-lg border border-line bg-canvas px-6 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand">
              Kategoriler
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-body">
            <span className="flex items-center gap-2"><BadgeCheck className="size-4 text-success" /> Resmî garanti</span>
            <span className="flex items-center gap-2"><Truck className="size-4 text-brand" /> Hızlı kargo</span>
            <span className="flex items-center gap-2"><Star className="size-4 fill-amber-400 text-amber-400" /> 4.8+ puan</span>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden="true" className="absolute -inset-4 rounded-[36px] bg-brand/15 blur-2xl" />
          <div className="relative overflow-hidden rounded-[28px] border border-carbon bg-carbon p-7 text-white shadow-2xl md:p-9">
            <div aria-hidden="true" className="absolute -top-24 -right-20 size-64 rounded-full bg-brand/25 blur-2xl" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">Haftanın ürünü</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">{featured.brand} {featured.name}</h2>
              </div>
              {featured.badge && <Badge tone={featured.badge.tone} className="rounded-full px-3 py-1.5">{featured.badge.label}</Badge>}
            </div>

            <div className="relative my-8 grid min-h-56 place-items-center">
              <div aria-hidden="true" className="absolute size-52 rounded-full border border-white/10 md:size-64" />
              {featured.image ? (
                <img src={featured.image} alt={featured.name} className="relative max-h-64 w-full object-contain" />
              ) : (
                <div className="relative text-center text-zinc-300">{featured.name}</div>
              )}
            </div>

            <div className="relative flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="text-3xl font-extrabold tracking-tight">₺{formatPrice(featured.price)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" /> {featured.rating.toFixed(1)} · {featured.reviews} değerlendirme
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ButtonLink href={featured.shopierUrl ?? "#urunler"} size="icon" aria-label="Shopier'da gör" className="size-11 rounded-lg">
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
              <p className="text-[11px] text-muted">Stokla sınırlı</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
