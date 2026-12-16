import { ArrowRight, Boxes, Instagram, Send } from "lucide-react";

const columns = [
  {
    title: "Kategoriler",
    links: ["Elektrikli Aletler", "El Aletleri", "Bağlantı & Sabitleme", "Boya & Kimyasal", "Ölçüm & Seviye"],
  },
  {
    title: "Markalar",
    links: ["Bosch", "Makita", "DeWalt", "Stanley", "Würth", "Hilti"],
  },
  {
    title: "Yardım",
    links: ["Sipariş Takibi", "İade ve Değişim", "Kargo Bilgileri", "Garanti Koşulları", "SSS"],
  },
];

export function Footer() {
  return (
    <footer className="bg-carbon text-white">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div>
            <a href="#ust" className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-brand text-lg font-black">L</span>
              <span className="text-lg font-extrabold tracking-tight">
                lotax<span className="text-brand">.tools</span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              Profesyoneller ve DIY tutkunları için güvenilir hırdavat. Doğru ürün,
              doğru fiyat, hızlı teslimat.
            </p>
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1.5">
              <span className="grid size-9 place-items-center rounded-lg bg-brand/15 text-brand">
                <Boxes className="size-5" />
              </span>
              <p className="text-xs text-zinc-300">
                <span className="block font-bold text-white">12.000+ ürün</span>
                tek çatı altında
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-xs font-bold tracking-wider uppercase">{column.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#urunler" className="text-sm text-zinc-400 transition-colors hover:text-brand">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500">© {new Date().getFullYear()} Lotax Tools. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <a href="#urunler" className="inline-flex items-center gap-1.5 hover:text-brand">
              Ürünleri keşfet <ArrowRight className="size-3.5" />
            </a>
            <a href="#ust" aria-label="Instagram" className="hover:text-brand"><Instagram className="size-4" /></a>
            <a href="#ust" aria-label="Bülten" className="hover:text-brand"><Send className="size-4" /></a>
            <a href="/admin/index.html" className="hover:text-brand">Yönetim</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
