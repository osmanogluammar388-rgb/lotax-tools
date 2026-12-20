import { decodeHtml, fetchShopierHtml, jsonResponse } from './_proxy-shopier.js';

function pick(html, patterns) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      const text = decodeHtml(match[1]);
      if (text.length > 2) return text;
    }
  }
  return '';
}

export async function onRequest(context) {
  try {
    const { request } = context;
    const url = new URL(request.url);
    const target = url.searchParams.get('url') || '';
    if (!target) return jsonResponse({ error: 'Ürün URL\'si gerekli.' }, 400);

    const { html, finalUrl } = await fetchShopierHtml(target);
    const description = pick(html, [
      /<div[^>]+id=["']product-info-pane["'][^>]*>([\s\S]{0,6000}?)<\/div>\s*<div/i,
      /<div[^>]+class=["'][^"']*product-description[^"']*["'][^>]*>([\s\S]{0,6000}?)<\/div>/i,
      /<div[^>]+class=["'][^"']*product-info-desc[^"']*["'][^>]*>([\s\S]{0,6000}?)<\/div>/i,
      /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i,
    ]);

    const price = pick(html, [
      /<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i,
      /<span[^>]+class=["'][^"']*price[^"']*["'][^>]*>([\s\S]{0,80}?)<\/span>/i,
    ]);

    return jsonResponse({ description: description || 'Bu ürün için Shopier\'da açıklama bulunamadı.', price, url: finalUrl });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'Shopier açıklaması alınamadı.' }, 502);
  }
}
