# Lotax Tools — Hırdavat E-Ticaret Sitesi

Astro + React + Tailwind CSS ile hazırlanmış **Lotax Tools** hırdavat sitesi. Ürünler, fiyatlar ve indirim kodları artık kod içinde değil, yönetim panelinden düzenlenen JSON dosyalarında.

## Yönetim paneli (Decap CMS)

Panel: **`/admin/`** (örn. `http://localhost:4321/admin/`)

Yayında giriş **GitHub OAuth** ile yapılır; Netlify Identity kullanılmaz. Netlify dışında GitHub OAuth sunucusu gerektiği için `functions/api/auth.js` ve `functions/api/callback.js` dosyaları Cloudflare Pages Functions olarak çalışır.

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - **Application name:** `Lotax Tools CMS`
   - **Homepage URL:** `https://lotax-tools.pages.dev`
   - **Authorization callback URL:** `https://lotax-tools.pages.dev`
2. Client ID ve Client Secret değerlerini Cloudflare Pages → **Settings → Environment variables** bölümüne `GITHUB_CLIENT_ID` ve `GITHUB_CLIENT_SECRET` olarak ekleyin (hem build hem Functions ortamı için).
3. Repo public olduğu için `auth_scope: public_repo` yeterlidir. Repo gizli yapılırsa `repo` olarak değiştirin.
4. `public/admin/config.yml` içindeki `site_url`, `display_url`, `backend.base_url` ve `backend.site_domain` şu an `https://lotax-tools.pages.dev`. Kendi domain'iniz bağlanırsa dördünü ve `SITE_URL` değerini birlikte güncelleyin.
5. Artık `/admin/` → **Ürünler / İndirim Kodları / Site Ayarları** bölümlerinden düzenleme yapabilirsiniz. Kaydetme GitHub'a commit atar, Cloudflare Pages siteyi otomatik yeniden derler.

> OAuth yalnızca production adresinde çalışır. `*.pages.dev` preview URL'leri için ayrı OAuth App gerekir.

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

## Shopier ile kart ödeme

Akış: müşteri formu doldurur → sipariş önce Supabase'e (veya demo modunda tarayıcıya) `pending` olarak kaydedilir → `PUBLIC_SHOPIER_PAYMENT_URL` tanımlıysa müşteri Shopier ödeme sayfasına yönlendirilir. Shopier tarafında kart bilgileri Shopier'da girilir; kart verisi bu siteye gelmez.

Kurulum:

1. Shopier hesabınızda ürün/ödeme bağlantısını oluşturun.
2. Cloudflare Pages → **Settings → Environment variables** içine `PUBLIC_SHOPIER_PAYMENT_URL` ekleyin (build ortamında da mevcut olmalı).
3. `SITE_URL` değerini site adresinizle eşleştirin (`https://lotax-tools.pages.dev`).
4. Yeni bir commit push edin veya **Deployments → Retry deployment** yapın.

Notlar:

- Bu entegrasyon "siparişi kaydet + Shopier linkine yönlendir" modelidir. Shopier callback/webhook ile siparişin otomatik `paid` işaretlenmesi için ayrıca Shopier API/webhook entegrasyonu gerekir.
- `PUBLIC_SHOPIER_PAYMENT_URL` boşsa sipariş yine kaydedilir; müşteri ödeme linki tanımlanınca bilgilendirilir.
- Havale/EFT seçeneğinde T.C. kimlik no zorunludur ve siparişle birlikte kaydedilir.

### Güvenlik notu

- `PUBLIC_SUPABASE_ANON_KEY` istemcide görünür; normaldir. SQL'de RLS açık ve ziyaretçiye **sadece INSERT** izni verilmiştir.
- `SUPABASE_SERVICE_ROLE_KEY` (kullanılıyorsa) yalnızca sunucu tarafında tutulmalı, tarayıcıya gönderilmemelidir.
- Kupon kontrolü şu an tarayıcıda yapılır. Ciddi indirimler için kupon doğrulamasını bir Supabase Edge Function/Cloudflare Function'a taşıyın.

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

## Yayına alma

Hedef yayın adresi: **https://lotax-tools.pages.dev** (Cloudflare Pages, ücretsiz plan). Eski `https://lotax-tools.netlify.app` adresi Netlify kredi nedeniyle askıda olduğu için güncel kodu almaz; yeni adres asıl adres kabul edilir.

> Netlify alt domaini başka hosting'e taşınamaz. Aynı adresi korumak için `lotax.tools` gibi kendi domain'inizi Cloudflare Pages'e bağlamanız gerekir.

1. **GitHub**: `https://github.com/osmanogluammar388-rgb/lotax-tools` repo'su public ve `main` branch'i güncel. Sonraki değişiklikler için:
   ```bash
   git add .
   git commit -m "Aciklama"
   git push
   ```
2. **Cloudflare Pages**: [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git** → GitHub → bu repo. **Project name alanına mutlaka `lotax-tools` yazın**; `*.pages.dev` adresi bu isimden üretilir. Repo adı da `lotax-tools` olduğu için varsayılan isim zaten doğru gelir.
3. **Build ayarları**: Root `/`, build command `npm run build`, build output `dist`. Cloudflare'ın yeni **Workers Builds** akışında “Framework preset” alanı bulunmaz; deploy adımı `npx wrangler deploy` komutunu çalıştırır. Repo kökündeki `wrangler.jsonc` bu komuta geçerli bir giriş noktası (`worker.js`) ve statik asset klasörü (`dist`) verir, böylece `Missing entry-point to Worker script or to assets directory` hatası oluşmaz. `wrangler.jsonc` olmadan Cloudflare otomatik `astro add cloudflare` çalıştırır ve build patlar. `worker.js`, `/api/auth` ve `/api/callback` yollarını `functions/api/` içindeki handler'lara yönlendirir; diğer yollar `dist` üzerinden statik sunulur. Panelde **Settings → Build → Deploy command** alanı varsa `npx wrangler deploy` olarak kalsın, değiştirmeyin.
4. **Ortam değişkenleri** (hem Build hem Production/Functions):
   - `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` (boşsa demo modu)
   - `PUBLIC_SHOPIER_PAYMENT_URL=https://www.shopier.com/lotax`
   - `SITE_URL=https://lotax-tools.pages.dev`
   - `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
   - `NODE_VERSION=22`
   
   `PUBLIC_*` değerleri derleme sırasında okunur; Workers Builds kullanıyorsanız bunları **Settings → Build → Build variables and secrets** bölümüne de ekleyin. `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` ise Worker çalışma zamanında okunur; **Settings → Variables and Secrets** içinde kalmalı.
5. **GitHub OAuth App**: Homepage ve callback URL'i `https://lotax-tools.pages.dev` olmalı; Client ID/Secret yukarıdaki değişkenlere yazılmalı.
6. **Deploy**: ilk bağlantı otomatik deploy eder. Sonraki push'lar otomatik yayınlanır. Cloudflare deploy listesinde **“Empty commit message”** görürsen *Retry deployment* yerine yeni bir commit push et; Cloudflare bazen retry sırasında boş mesajlı deployment oluşturur ve build başlamaz. Site: `https://lotax-tools.pages.dev` · Panel: `https://lotax-tools.pages.dev/admin/`.

Sonradan gerçek domain'e geçiş: Cloudflare Pages → **Custom domains → Add domain** → `lotax.tools` (DNS kayıtları Cloudflare'da yapılır). Ardından `config.yml` içindeki `site_url`, `display_url`, `backend.base_url`, `backend.site_domain`, `.env` / Pages `SITE_URL` ve GitHub OAuth App URL'lerini `https://lotax.tools` olarak güncelleyip push edin.

## Çalıştırma

```bash
npm install
npm run dev
```

> `AGENTS.md` talimatına göre geliştirme sunucusu `astro dev --background` ile başlatılır; `astro dev stop`, `astro dev status`, `astro dev logs` ile yönetilir.

Üretim: `npm run build` → `dist/`.
