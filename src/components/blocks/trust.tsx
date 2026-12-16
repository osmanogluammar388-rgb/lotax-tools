import { CreditCard, RotateCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react";

const items: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Truck, title: "Hızlı kargo", text: "17:00'ye kadar verilen siparişler aynı gün yola çıkar." },
  { icon: ShieldCheck, title: "Resmî garanti", text: "Tüm ürünler distribütör garantisiyle ve faturayla gönderilir." },
  { icon: RotateCcw, title: "Kolay iade", text: "Beğenmediğiniz ürünü 14 gün içinde ücretsiz iade edin." },
  { icon: CreditCard, title: "Güvenli ödeme", text: "Tüm banka kartları ve taksit seçenekleri geçerlidir." },
];

export function Trust() {
  return (
    <section className="container-x py-2 md:py-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="surface-card flex gap-4 rounded-2xl p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-peach text-brand">
              <Icon className="size-5" strokeWidth={1.8} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-body">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
