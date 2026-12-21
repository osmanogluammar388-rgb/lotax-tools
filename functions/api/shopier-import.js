import { decodeHtml, fetchShopierHtml, jsonResponse } from './_proxy-shopier.js';

const STORE_URL = 'https://www.shopier.com/lotax';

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
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[1]);
    return Object.values(parsed).map(decodeHtml);
  } catch {
    return [];
  }
}

export function guessCategory(name) {
  const v = String(name).toLocaleLowerCase('tr-TR');
  if (/seramik kesme|fayans kesme|mermer kesme|elmas.*panç|elmas.*panc|panç|panc/.test(v)) return 'seramik-kesme';
  if (/akülü|akulu|vantuz|şarjlı|sarjli/.test(v)) return 'akulu';
  if (/tornavida/.test(v)) return 'tornavida';
  if (/karıştırıcı|karistirici|boya|astar|vernik|tiner|fırça|firca|rulo|mala|spatula|badana/.test(v)) return 'boyaci';
  if (/alçı|alci|sıva|siva/.test(v)) return 'alci-siva';
  if (/silikon|tutkal|köpük|kopuk|poliüretan|kimyasal|çimento|cimento|harç|harc/.test(v)) return 'yapi-kimyasal';
  if (/pas sökücü|pas sokucu|yağlayıcı|yaglayici|sıvı gres|sivi gres|koruyucu|wd-?40|çok amaçlı|cok amacli|kontak sprey|fren/.test(v)) return 'oto-bakim';
  if (/süpürge|supurge|temizlik|paspas|kova|bez|deterjan/.test(v)) return 'temizlik';
  if (/matkap|taşlama|taslama|zımpara|zimbra|daire testere|dekupaj|kırıcı|kirici|delici|kaynak|lazer/.test(v)) return 'elektrikli';
  if (/gönye|gonye|metre|terazi|açı ölçer|kumpas|cetvel/.test(v)) return 'el-aletleri';
  return 'el-aletleri';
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
    // Ürün sayfasına erişilemezse kart bilgileriyle devam et.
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

    products = products.map((product) => ({
      ...product,
      category: guessCategory(product.name),
      brand: 'Lotax',
      stock: 'in',
      icon: 'drill',
    }));

    if (withDescriptions) {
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
    return jsonResponse({ error: error instanceof Error ? error.message : 'Shopier verisi alınamadı.', products: [] }, 502);
  }
}
