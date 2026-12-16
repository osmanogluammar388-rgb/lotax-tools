# Lotax Tools — Hırdavat E-Ticaret Sitesi

Astro + React + Tailwind CSS ile hazırlanmış **Lotax Tools** hırdavat sitesi. Ürünler, fiyatlar ve indirim kodları artık kod içinde değil, yönetim panelinden düzenlenen JSON dosyalarında.

## Yönetim paneli (Decap CMS)

Panel: **`/admin/index.html`** (örn. `http://localhost:4321/admin/index.html`)

Yerel ortamda panel açılır ama giriş yapamaz; giriş için hosting tarafında **Netlify Identity + Git Gateway** açılmalı:

1. Projeyi GitHub'a push edip Netlify'e bağlayın (build: `npm run build`, publish: `dist`).
2. Netlify → **Site configuration → Identity → Enable Identity**.
3. **Identity → Git Gateway → Enable Git Gateway**.
4. **Identity → Invite users** ile kendi e-postanıza davet gönderin, Identity üzerinden giriş yapın.
5. `public/admin/config.yml` içindeki `site_url` değerini kendi domain'inizle değiştirin.
6. Artık `/admin/index.html` → **Ürünler / İndirim Kodları / Site Ayarları** bölümlerinden düzenleme yapabilirsiniz. Kaydetme GitHub'a commit atar, Netlify siteyi otomatik yeniden derler.

> Başka hosting kullanıyorsanız `backend` bölümünü GitHub backend ile değiştirebilirsiniz:
> ```yaml
> backend:
>   name: github
>   repo: kullanici/lotax-tools
>   branch: main
>   auth_type: pkce
> ```
> Bu yöntemde GitHub OAuth App oluşturup `client_id` eklemeniz gerekir.

### Yönetilebilen içerikler

| Bölüm | Dosya | Neler değişir |
| --- | --- | --- |
| Ürünler | `src/content/products.json` | Ad, marka, fiyat, eski fiyat, stok, rozet, ikon, garanti |
| İndirim Kodları | `src/content/coupons.json` | Kod, yüzde/tutar, minimum tutar, aktif/pasif, bitiş tarihi |
| Site Ayarları | `src/content/site.json` | Üst bar duyurusu, kargo eşiği, kampanya metni, öne çıkan kupon |

> JSON dosyalarını elle düzenlerseniz geçerli JSON syntax'ını koruyun; bozulursa derleme hata verir.

## Siparişler (Supabase)

Sipariş formu ürünleri, ara toplamı, indirimi ve teslimat bilgilerini Supabase `orders` tablosuna yazar.

1. [supabase.com](https://supabase.com) → yeni proje oluşturun.
2. SQL Editor içinde `supabase/schema.sql` dosyasını çalıştırın (tablo + insert politikası).
3. `.env.example` dosyasını `.env` olarak kopyalayın ve değerleri doldurun:
   ```env
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
4. `npm run build` ve yeniden yayınlayın.
5. Siparişleri **Supabase → Table Editor → orders** ekranından görüp durum (`status`) alanını güncelleyebilirsiniz.

Anahtarlar boşsa site **demo modunda** çalışır: siparişler tarayıcının `localStorage` alanına (`lotax:demo-orders`) kaydedilir, gerçek sipariş olmaz.

### Güvenlik notu

- `PUBLIC_SUPABASE_ANON_KEY` istemcide görünür; normaldir. SQL'de RLS açık ve ziyaretçiye **sadece INSERT** izni verilmiştir.
- Kupon kontrolü şu an tarayıcıda yapılır. Ciddi indirimler için kupon doğrulamasını bir Supabase Edge Function'a taşımanız gerekir; aksi halde kodlar gzip ile incelenebilir.
- Gerçek ödeme (kart/taksit) henüz yok; sipariş kaydı kapalı devre. Ödeme için iyzico/Stripe entegrasyonu eklenebilir.

## Renk sistemi

| Kullanım | HEX |
| --- | --- |
| Ana zemin | `#FFFFFF` |
| İkincil zemin | `#F4F4F5` |
| Header / Footer | `#18181B` |
| Ana vurgu | `#FF6B00` |
| Hover | `#E55A00` |
| Kampanya zemin | `#FFF7ED` |
| Başlık / fiyat | `#09090B` |
| Gövde metin | `#52525B` |
| Pasif metin | `#A1A1AA` |
| Kenarlık | `#E4E4E7` |
| Stok / kargo | `#16A34A` |
| İndirim | `#DC2626` |
| Stok uyarısı | `#D97706` |
| Garanti | `#2563EB` |

Tüm kodlar `src/styles/global.css` içindeki `@theme` bloğunda.

## Kaynak repo kararı

| Repo | Kullanım |
| --- | --- |
| [withastro/astro](https://github.com/withastro/astro) | Statik site iskeleti ve derleme |
| [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | `lucide-react` ikonları (Drill, Hammer, Wrench, Truck…) |
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | `Button`, `Badge`, `Card`, `cn()` — CVA + clsx + tailwind-merge |
| [TailGrids/tailgrids](https://github.com/TailGrids/tailgrids) | Kategori, kampanya, ürün kartı, güven bandı blokları |
| [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | Marquee, spotlight, reveal animasyon fikirleri |

Repo'lar klonlanmadı; sadece gerekli desenler alındı. `lucide-react`, Node SSR uyumu için `0.577.0` sürümüne sabitlendi. CMS için `decap-cms` CDN'den yüklenir, ek dependency yok.

## Çalıştırma

```bash
npm install
npm run dev
```

> `AGENTS.md` talimatına göre geliştirme sunucusu `astro dev --background` ile başlatılır; `astro dev stop`, `astro dev status`, `astro dev logs` ile yönetilir.

Üretim: `npm run build` → `dist/`.
