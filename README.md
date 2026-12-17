# Lotax Tools — Hırdavat E-Ticaret Sitesi

Astro + React + Tailwind CSS ile hazırlanmış **Lotax Tools** hırdavat sitesi. Ürünler, fiyatlar ve indirim kodları artık kod içinde değil, yönetim panelinden düzenlenen JSON dosyalarında.

## Yönetim paneli (Decap CMS)

Panel: **`/admin/index.html`** (örn. `http://localhost:4321/admin/index.html`)

Yerel ortamda panel açılır ama giriş yapamaz; giriş için hosting tarafında **Netlify Identity + Git Gateway** açılmalı:

1. Projeyi GitHub'a push edip Netlify'e bağlayın (build: `npm run build`, publish: `dist`).
2. Netlify → **Site configuration → Identity → Enable Identity**.
3. **Identity → Git Gateway → Enable Git Gateway**.
4. **Identity → Invite users** ile kendi e-postanıza davet gönderin, Identity üzerinden giriş yapın.
5. `public/admin/config.yml` içindeki `site_url` şu an `https://lotax-tools.netlify.app`. Gerçek domain `lotax.tools` bağlandığında burayı ve `SITE_URL` değerini ona göre değiştirin.
6. Artık `/admin/index.html` → **Ürünler / İndirim Kodları / Site Ayarları** bölümlerinden düzenleme yapabilirsiniz. Kaydetme GitHub'a commit atar, Netlify siteyi otomatik yeniden derler.

> Başka hosting kullanıyorsanız `backend` bölümünü GitHub backend ile değiştirebilirsiniz:
> ```yaml
> backend:
>   name: github
>   repo: osmanogluammar388-rgb/otomasyondenemetiktok2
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

## iyzico ile gerçek kart ödeme

Akış: müşteri formu doldurur → `/.netlify/functions/iyzico-checkout` siparişi Supabase'e `pending` olarak yazar ve iyzico Checkout Form oturumu açar → müşteri iyzico sayfasında kartını girer → iyzico `/.netlify/functions/iyzico-callback` adresine döner → function `checkoutForm.retrieve` ile sonucu doğrulayıp siparişi `paid`/`failed` olarak günceller → `/odeme-sonucu/` sayfasına yönlendirir.

Kurulum:

1. [iyzico](https://iyzico.com) → üye iş yeri başvurusu (test için sandbox hesabı yeterli).
2. iyzico panelinden **API Key** ve **Secret Key** alın. Test için `IYZIPAY_URI=https://sandbox-api.iyzipay.com`, canlı için `https://api.iyzipay.com`.
3. Netlify → **Site configuration → Environment variables** şunları ekleyin:
   `IYZIPAY_API_KEY`, `IYZIPAY_SECRET_KEY`, `IYZIPAY_URI`, `SITE_URL=https://lotax-tools.netlify.app`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Supabase SQL Editor içinde `supabase/schema.sql`'i tekrar çalıştırın (iyzico kolonları `add column if not exists` ile eklenir).
5. iyzico panelinde **callback URL** alanına `https://lotax-tools.netlify.app/.netlify/functions/iyzico-callback` girin. (Kod bunu isteğe de gönderir; panelde tanımlı olması zorunludur.)
6. **Trigger deploy** → kartlı ödeme canlıya geçer. Anahtarlar yoksa Kart seçeneği demo kayıt akışına düşer.

> Netlify site adınız farklıysa `SITE_URL`, `site_url` ve callback URL'ini o adresle değiştirin; aksi halde yönlendirme boş adrese gider.

### Güvenlik notu

- `PUBLIC_SUPABASE_ANON_KEY` istemcide görünür; normaldir. SQL'de RLS açık ve ziyaretçiye **sadece INSERT** izni verilmiştir.
- Kupon kontrolü şu an tarayıcıda yapılır. Ciddi indirimler için kupon doğrulamasını bir Supabase Edge Function'a taşımanız gerekir; aksi halde kodlar gzip ile incelenebilir.
- Ödeme adımında şu an sadece **Havale/EFT** görünür (kapıda ödeme kaldırıldı, Kart geçici gizli). Havale'de **T.C. kimlik no** zorunludur ve siparişle birlikte kaydedilir. Kart seçeneğini geri açmak için `src/components/blocks/cart-drawer.tsx` içindeki `CARD_PAYMENT_ENABLED = false` değerini `true` yapın. Kart açıkken müşteri iyzico'nun hosted ödeme sayfasına yönlendirilir; **kart numarası, son kullanma ve CVV sitemize hiç gelmez**. iyzico API'si kartlı ödemede alıcı T.C. kimlik no da istediği için Kart geri açıldığında bu alanı tekrar eklemek gerekir.
- **Shopier**: ürün kartına "Shopier'de öde" butonu, CMS'deki **Shopier linki** alanı doluysa görünür. Link yeni sekmede açılır; ödeme Shopier'in kendi ürün sayfasında yapılır. Shopier bireysel üyelik destekler (kimlik + kişisel banka hesabı, şirket gerekmez). Çoklu ürün sepeti Shopier'e otomatik aktarılmaz; ürün linki tek ürün içindir. Tam entegrasyon için Shopier REST API (`/products`, `order.created` webhook) kullanılabilir.
- `SUPABASE_SERVICE_ROLE_KEY` yalnızca Netlify Function tarafında kullanılır, asla tarayıcıya gönderilmez. RLS açık olduğu için servis anahtarı satır güncellemesini yapabilir.
- Kupon kontrolü hâlâ tarayıcıda yapılır. Ciddi indirimler için kupon doğrulamasını bir Function'a taşıyın.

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

Hedef yayın adresi: **https://lotax-tools.netlify.app**. Marka adı `lotax.tools` olarak kalır; isterseniz sonradan gerçek domain bağlanır.

> Netlify site adlarında nokta (`.`) kullanılmaz; `lotax.tools.netlify.app` bir site adı olamaz. Netlify ilk açılışta `unique-mooncake-5e02a5` adını vermişti; *Change site name* ile `lotax-tools` yapıldığında adres yukarıdaki olur. `site_url`, `SITE_URL` ve callback URL'i bu adrese eşitlendi.

1. **GitHub**: `https://github.com/osmanogluammar388-rgb/otomasyondenemetiktok2` repo'su açıldı ve yerel proje buna bağlandı (`origin`). Repo **gizliyse** Netlify GitHub App'in o repo'ya erişimi olmalı; en kolayı repo'yu *Settings → General → Danger Zone → Change visibility → Make public* yapmaktır.
2. Sonraki değişiklikler için:
   ```bash
   git add .
   git commit -m "Aciklama"
   git push
   ```
3. **Netlify**: repo zaten import edildi ve yayında (*Add new site → Import an existing repository → GitHub* yoluyla). `netlify.toml` build ayarlarını otomatik okur (`npm run build` → `dist`).
4. **Site adı**: Netlify → *Site configuration → Change site name* → `lotax-tools`. Adres `https://lotax-tools.netlify.app` olur; kod tarafı bu adrese hazır. Name değişikliği sonrası Netlify otomatik deploy tetikler.
5. **Admin girişi**: Identity → Enable Identity, Git Gateway → Enable, *Invite users* ile kendi mailinizi davet edin. Panel: `https://lotax-tools.netlify.app/admin/index.html` (`config.yml` içindeki `site_url` bu adresle eşleşmeli).
6. **Supabase + iyzico**: yukarıdaki bölümlere göre environment variable'ları ekleyip *Trigger deploy*.
7. Site: `https://lotax-tools.netlify.app` · Panel: `https://lotax-tools.netlify.app/admin/index.html`

Sonradan gerçek domain'e geçiş: Netlify → *Domain management → Add custom domain* → `lotax.tools`, DNS kayıtlarını yapın, ardından `config.yml`, `SITE_URL` ve iyzico callback URL'ini `https://lotax.tools` olarak güncelleyip push edin.

## Çalıştırma

```bash
npm install
npm run dev
```

> `AGENTS.md` talimatına göre geliştirme sunucusu `astro dev --background` ile başlatılır; `astro dev stop`, `astro dev status`, `astro dev logs` ile yönetilir.

Üretim: `npm run build` → `dist/`.
