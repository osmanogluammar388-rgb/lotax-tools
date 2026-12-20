import { useState } from "react";
import { BadgePercent, Check, Copy, Gift, Truck } from "lucide-react";
import { featuredCoupon, siteSettings } from "../../lib/coupons";
import { formatPrice } from "../../lib/products";

export function Campaign() {
  const [copied, setCopied] = useState(false);
  const code = featuredCoupon?.code ?? "LOTAX10";

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Tarayıcı izin vermezse kod görünür kalmaya devam eder.
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section id="kampanyalar" className="container-x py-16 md:py-20">
      <div className="mb-9">
        <p className="text-xs font-bold tracking-[0.18em] text-brand uppercase">Kampanyalar</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
          Bu hafta <span className="text-brand">kaçırılmayacak fırsatlar.</span>
        </h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-peach p-7 md:p-9">
          <div aria-hidden="true" className="absolute -right-10 -bottom-16 size-56 rounded-full bg-brand/10 blur-2xl" />
          <div className="relative flex h-full flex-col justify-between gap-8">
            <div>
              <BadgePercent className="size-9 text-brand" />
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
                {siteSettings.campaignTitle} <span className="text-brand">{siteSettings.campaignAccent}</span>
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-body">
                {siteSettings.campaignText}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg border border-dashed border-brand/50 bg-canvas px-4 py-2.5 font-mono text-sm font-bold tracking-widest text-ink">
                {code}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Kopyalandı" : "Kodu kopyala"}
              </button>
            </div>
          </div>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-3xl p-7">
          <Truck className="size-9 text-brand" />
          <div className="mt-8">
            <h3 className="text-lg font-bold text-ink">Kargo bizden</h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              {formatPrice(siteSettings.freeShippingLimit)} TL ve üzeri siparişlerde kargo ücreti ödemezsiniz.
            </p>
          </div>
        </div>

        <div className="surface-card flex flex-col justify-between rounded-3xl p-7">
          <Gift className="size-9 text-brand" />
          <div className="mt-8">
            <h3 className="text-lg font-bold text-ink">Hediye set</h3>
            <p className="mt-2 text-sm leading-relaxed text-body">
              {formatPrice(siteSettings.giftLimit)} TL üzeri alışverişlerde 24'lü bit seti hediye.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
