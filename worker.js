// Workers Builds için giriş noktası.
// Statik dosyalar `dist/` klasöründen Cloudflare Assets tarafından sunulur.
// Bu Worker yalnızca statik karşılığı olmayan /api yollarını karşılar.

import * as auth from './functions/api/auth.js';
import * as callback from './functions/api/callback.js';

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/auth') {
      return auth.onRequest({ request, env, ctx });
    }

    if (pathname === '/api/callback') {
      return callback.onRequest({ request, env, ctx });
    }

    return new Response('Not found', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  },
};
