import { decodeHtml, fetchShopierHtml, jsonResponse } from './_proxy-shopier.js';

const STORE_URL = 'https://www.shopier.com/lotax';
const API_BASE = 'https://api.shopier.com/v1';

// Shopier kategori başlıklarını site anahtarlarına eşler.
const CATEGORY_MAP = [
  [/elektrikli el aletleri/i, 'elektrikli'],
  [/akülü|akulu|şarjlı/i, 'akulu'],
  [/tornavida/i, 'tornavida'],
  [/seramik kesme|kesme makineleri/i, 'seramik-kesme'],
  [/seramik uygulama|fayans|karo/i, 'seramik-uygulama'],
  [/boyacı|boya/i, 'boyaci'],
  [/alçı|alci|sıva|siva/i, 'alci-siva'],
  [/yapı kimyasal|kimyasal/i, 'yapi-kimyasal'],
  [/oto bakım|oto bakim/i, 'oto-bakim'],
  [/genel temizlik|temizlik ekipman|temizlik/i, 'temizlik'],
  [/el aletleri/i, 'el-aletleri'],
];

export function categoryKey(title) {
  const value = String(title || '').toLocaleLowerCase('tr-TR');
  for (const [pattern, key] of CATEGORY_MAP) if (pattern.test(value)) return key;
  return value
    .replace(/ı/g, 'i').replace(/İ/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'diger';
}

export function guessCategory(name) {
  const v = String(name).toLocaleLowerCase('tr-TR');
  if (/seramik kesme|fayans kesme|elmas.*panç|elmas.*panc|panç|panc/.test(v)) return 'seramik-kesme';
  if (/akülü|akulu|vantuz|şarjlı|sarjli/.test(v)) return 'akulu';
  if (/tornavida/.test(v)) return 'tornavida';
  if (/karıştırıcı|karistirici|boya|astar|vernik|tiner|fırça|firca/.test(v)) return 'boyaci';
  if (/alçı|alci|sıva|siva/.test(v)) return 'alci-siva';
  if (/silikon|tutkal|köpük|kimyasal|çimento|harç/.test(v)) return 'yapi-kimyasal';
  if (/pas sökücü|yağlayıcı|gres|koruyucu|wd-?40|kontak sprey/.test(v)) return 'oto-bakim';
  if (/süpürge|supurge|temizlik|paspas|kova|bez/.test(v)) return 'temizlik';
  if (/matkap|taşlama|zımpara|daire testere|dekupaj|kırıcı|delici/.test(v)) return 'elektrikli';
  return 'el-aletleri';
}

function brandFromTitle(title) {
  const known = ['SGS', 'FIXED', 'BOSCH', 'MAKITA', 'DEWALT', 'STANLEY', 'WÜRTH', 'HILTI', 'METABO', 'KÄRCHER', 'İZELTAŞ', 'SOMAFIX'];
  const upper = String(title).toLocaleUpperCase('tr-TR');
  return known.find((brand) => upper.startsWith(brand)) || 'Lotax';
}

async function shopierApi(token, path) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { accept: 'application/json', authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Shopier API ${response.status}: ${body.slice(0, 160)}`);
  }
  return response.json();
}

async function fetchAll(token, path) {
  const all = [];
  for (let page = 1; page <= 20; page += 1) {
    const separator = path.includes('?') ? '&' : '?';
    const batch = await shopierApi(token, `${path}${separator}limit=50&page=${page}`);
    const list = Array.isArray(batch) ? batch : (batch?.data ?? []);
    if (!Array.isArray(list) || list.length === 0) break;
    all.push(...list);
    if (list.length < 50) break;
  }
  return all;
}

async function importFromApi(token) {
  const [rawCategories, rawProducts] = await Promise.all([
    fetchAll(token, '/categories'),
    fetchAll(token, '/products'),
  ]);

  const categories = rawCategories.map((c) => ({ id: String(c.id), title: c.title, key: categoryKey(c.title) }));

  const products = rawProducts.map((p, index) => {
    const cats = Array.isArray(p.categories) ? p.categories : [];
    const primary = (Array.isArray(p.media) ? p.media : []).find((m) => m.placement === 1) || (Array.isArray(p.media) ? p.media[0] : null);
    const priceData = p.priceData || {};
    const price = Number(priceData.discountedPrice ?? priceData.price ?? 0) || 0;
    const oldPrice = priceData.discount && Number(priceData.price) > price ? Number(priceData.price) : undefined;
    const rawCategory = cats[0]?.title || '';
    return {
      id: Number(String(p.id).replace(/\D/g, '')) || index + 1,
      brand: brandFromTitle(p.title),
      name: String(p.title || '').trim(),
      category: categoryKey(rawCategory),
      shopierCategory: rawCategory,
      price,
      oldPrice,
      image: primary?.url || '',
      shopierUrl: p.url || '',
      description: decodeHtml(p.description || ''),
      stock: p.stockStatus === 'outOfStock' ? 'low' : 'in',
      icon: 'drill',
    };
  });

  return {
    source: 'api',
    count: products.length,
    categories,
    products,
  };
}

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
    products.push({ shopierUrl: url, name: decodeHtml(name), image, price: Number(digits) || 0, description: '' });
  }
  return products;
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
  } catch { /* ürün sayfası okunamadı */ }
  return product;
}

async function importFromStore(withDescriptions) {
  const { html } = await fetchShopierHtml(STORE_URL);
  let products = parseStore(html);
  if (!products.length) throw new Error('Shopier mağaza sayfasında ürün bulunamadı.');
  products = products.map((product) => ({
    ...product,
    category: guessCategory(product.name),
    brand: brandFromTitle(product.name),
    stock: 'in',
    icon: 'drill',
  }));
  if (withDescriptions) {
    for (let i = 0; i < products.length; i += 6) {
      const enriched = await Promise.all(products.slice(i, i + 6).map(fetchDescription));
      products.splice(i, enriched.length, ...enriched);
    }
  }
  const categoryMatch = html.match(/const\s+\$categories\s*=\s*(\{[\s\S]{0,4000}?\});/i);
  let categories = [];
  if (categoryMatch) {
    try {
      categories = Object.values(JSON.parse(categoryMatch[1])).map((title) => ({
        title: decodeHtml(title),
        key: categoryKey(title),
      }));
    } catch { categories = []; }
  }
  return { source: 'scrape', count: products.length, categories, products };
}

export async function onRequest(context) {
  try {
    const { request, env } = context;
    const url = new URL(request.url);
    const withDescriptions = url.searchParams.get('descriptions') === '1';
    const token = String(env?.SHOPIER_API_TOKEN || request.headers.get('x-shopier-token') || '').trim();

    let data;
    let apiError = '';
    if (token) {
      try {
        data = await importFromApi(token);
      } catch (error) {
        apiError = error instanceof Error ? error.message : 'Shopier API hatası';
      }
    }
    if (!data) data = await importFromStore(withDescriptions);
    return jsonResponse({ ...data, apiError });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Shopier verisi alınamadı.', products: [] }, 502);
  }
}
