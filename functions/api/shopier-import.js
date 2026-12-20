import { decodeHtml, fetchShopierHtml, jsonResponse } from './_proxy-shopier.js';

const STORE_URL = 'https://www.shopier.com/lotax';

// Mağaza sayfasındaki ürün kartlarından alanları çıkarır.
function parseStore(html) {
  const products = [];
  const seen = new Set();
  const cardRe = /<a\s+href="(https:\/\/www\.shopier\.com\/lotax\/\d+)"[^>]*>[\s\S]{0,3000}?<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>[\s\S]{0,6000}?data-price="([^"]+)"/gi;
  let match;
  while ((match = cardRe.exec(html))) {
    const [, url, image, name, priceRaw] = match;
    if (seen.has(url)) continue;
    seen.add(url);
    const cleaned = String(priceRaw).replace(/[^\d.,]/g, '');
    const normalized = cleaned.includes(',') ? cleaned.replace(/\./g, '') : cleaned;
    const digits = normalized.split(/[.,]/)[0];
    products.push({
      shopierUrl: url,
      name: decodeHtml(name),
      image,
      price: Number(digits) || 0,
      description: '',
    });
  }
  return products;
}

function parseCategories(html) {
  const match = html.match(/const\s+\$categories\s*=\s*(\{[\s\S]{0,4000}?\});/i);
  if (!match) return {};
  try {
    const parsed = JSON.parse(match[1]);
    return Object.values(parsed).map(decodeHtml);
  } catch {
    return [];
  }
}

// Ürün adına göre kategori tahmini (panelde değiştirilebilir).
export function guessCategory(name) {
  const value = String(name).toLocaleLowerCase('tr-TR');
  if (/vantuz|matkap|darbeli|kirdö|tornavida seti|akülü|testere|zımpara|polisaj|kesici|frez|delme|pala|hilti/i.test(value)) return 'elektrikli';
  if (/tornavida|anahtar|çekiç|karga|pense|kerpeten|lutye|metro|kürek|mallet|tokmak|bıçak|maket/i.test(value)) return 'el';
  if (/kablo|fiş|priz|soket|bağlantı|vida|dübel|braket|klips|kelepçe|contro|klemens/i.test(value)) return 'baglanti';
  if (/boya|vernik|astar|tiner|silikon|sprey|yağ|temizleyici|kimyasal|macun|alçı/i.test(value)) return 'boya';
  if (/ölçer|seviye|lazer|metre|kumpas|angle| açı|pusula|termometre|nimetsu|nişan/i.test(value)) return 'olcum';
  if (/temizlik|süpürge|fırça|bez|sünger|paspas|kova|toz|hava|vakum|tozalma/i.test(value)) return 'temizlik';
  return 'el';
}

async function fetchDescription(product) {
  try {
    const { html } = await fetchShopierHtml(product.shopierUrl);
    const candidates = [
      /<div[^>]+id=["']product-info-pane["'][^>]*>([\s\S]{0,6000}?)<\/div>\s*<div/i,
      /<div[^>]+class=["'][^"']*product-description[^"']*["'][^>]*>([\s\S]{0,6000}?)<\/div>/i,
    ];
    for (const re of candidates) {
      const match = html.match(re);
      if (!match) continue;
      const text = decodeHtml(match[1]);
      if (text.length > 2) return { ...product, description: text };
    }
  } catch {
    // Ürün sayfası erişilemezse kart bilgileriyle devam et.
  }
  return product;
}

export async function onRequest(context) {
  try {
    const { request } = context;
    const url = new URL(request.url);
    const withDescriptions = url.searchParams.get('descriptions') === '1';

    const { html } = await fetchShopierHtml(STORE_URL);
    let products = parseStore(html);
    if (!products.length) {
      return jsonResponse({ error: 'Shopier mağaza sayfasında ürün bulunamadı.', products: [] }, 502);
    }

    products = products.map((product) => ({ ...product, category: guessCategory(product.name), brand: 'lotax', stock: 'in', icon: 'drill' }));

    if (withDescriptions) {
      // Mağaza sayfasındaki ürünler için açıklamaları makul sayıda paralel istekle al.
      const batchSize = 6;
      for (let i = 0; i < products.length; i += batchSize) {
        const batch = products.slice(i, i + batchSize);
        const enriched = await Promise.all(batch.map(fetchDescription));
        products.splice(i, batch.length, ...enriched);
      }
    }

    return jsonResponse({
      source: STORE_URL,
      count: products.length,
      categories: parseCategories(html),
      products,
    });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Shopier ürünleri çekilemedi.', products: [] }, 502);
  }
}
