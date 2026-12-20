// Workers Builds için giriş noktası.
// Statik dosyalar `dist/` klasöründen Cloudflare Assets tarafından sunulur.
// Bu Worker yalnızca statik karşılığı olmayan /api yollarını karşılar.

import * as auth from './functions/api/auth.js';
import * as callback from './functions/api/callback.js';
import * as productDescription from './functions/api/product-description.js';
import * as shopierImport from './functions/api/shopier-import.js';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/auth') return auth.onRequest({ request, env, ctx });
    if (pathname === '/api/callback') return callback.onRequest({ request, env, ctx });
    if (pathname === '/api/product-description') return productDescription.onRequest({ request, env, ctx });
    if (pathname === '/api/shopier-import') return shopierImport.onRequest({ request, env, ctx });
    if (pathname === '/api/health') return json({ ok: true, service: 'lotax-tools' });

    return env.ASSETS.fetch(request);
  },
};
