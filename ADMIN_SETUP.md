# Lotax Tools — Yönetim Paneli Kurulumu

Yayın adresi: **https://lotax-tools.pages.dev**
Admin: **https://lotax-tools.pages.dev/admin/**
Shopier çekim ekranı: **https://lotax-tools.pages.dev/admin/shopier.html**

## 1. GitHub OAuth (redirect_uri hatası)

`Be careful! The redirect_uri is not associated with this application.` hatası, GitHub OAuth App'te kayıtlı callback adresiyle istekte gönderilen adresin birebir aynı olmamasından kaynaklanır.

GitHub → Settings → Developer settings → OAuth Apps → ilgili uygulama → **Authorization callback URL** alanına **tam olarak** şunu yazın:

```
https://lotax-tools.pages.dev/api/callback
```

- Sondaki `/` yok, `www` yok, `http` yok.
- Aynı uygulamanın **Homepage URL**: `https://lotax-tools.pages.dev`
- Client ID / Client Secret'ı Cloudflare → Workers/Pages → Settings → Variables and Secrets bölümünde şu adlarla tanımlayın:
  - `GITHUB_CLIENT_ID`
  - `GITHUB_CLIENT_SECRET`
  - `SITE_URL = https://lotax-tools.pages.dev` (opsiyonel; tanımlıysa callback adresi bundan üretilir)

Kod tarafında `/api/auth` ve `/api/callback` aynı origin'i kullanır (`SITE_URL` veya istek origin'i), bu yüzden yönlendirme tutarlıdır.

## 2. Arkadaşının admin paneline girmesi

1. GitHub'da repo sahibi: **Settings → Collaborators → Add people** ile arkadaşının GitHub kullanıcı adını ekle ve daveti onayla.
2. Arkadaşın `https://lotax-tools.pages.dev/admin/` adresine gider, **GitHub ile** oturum açar.
3. İzin yeterli: `public_repo` (repo public ise yazma için collaborator yeterli). Gerekirse OAuth App'in `scope` değerini `public_repo` olarak bırak.
4. Ürünleri çekme yetkisi de aynı GitHub oturumuyla çalışır: `/admin/shopier.html` sayfasındaki **Siteye kaydet** butonu, tarayıcıdaki GitHub token'ıyla `src/content/products.json` dosyasına commit atar. Ayrıca bir sunucu secret'ı gerekmez.

## 3. Shopier'den ürün çekme

- Admin panelindeki sabit **Shopier'den Çek** butonuna basın (veya `/admin/shopier.html`).
- **Shopier'den ürünleri çek**: mağaza sayfasındaki ürünleri (ad, görsel, fiyat, Shopier linki) okur.
- **Açıklamaları da çek** kutusu işaretlenirse her ürün sayfasındaki "Ürün açıklaması" sekmesi okunur.
- Kategoriler otomatik tahmin edilir; tablodaki seçim kutusundan düzeltilebilir.
- **Siteye kaydet**: mevcut katalogla eşleştirir, yeni ürünleri ekler, güncellenenleri yazar ve `main` branch'ine commit eder. Cloudflare/Workers Builds otomatik yeniden yayınlar.

Not: Shopier'in herkese açık ürün sayfasında açıklama olmayan ürünlerde sitede "Bu ürün için açıklama henüz eklenmemiş." mesajı gösterilir. Açıklamayı CMS'ten (`Ürün açıklaması` alanı) da düzenleyebilirsiniz.

## 4. Ödeme akışı

Sepette **tek ürün** varsa ödeme, o ürünün kendi Shopier sayfasına yönlendirir; ödeme yöntemleri (kart, taksit vb.) orada görünür. Çoklu ürünlerde Shopier mağaza sayfasına gidilir. `platform_order_id` / `amount` query parametreleri Shopier'in genel ödeme formunu açmadığı için kaldırıldı; sipariş yine Supabase'e (yoksa demo modunda tarayıcıya) kaydedilir.

## 5. Tema

Üst bardaki güneş/ay butonu açık-koyu temayı değiştirir ve tercihi `localStorage` (`lotax:theme`) içinde saklar. İlk açılışta işletim sistemi tercihi kullanılır.
