const STATE_COOKIE = 'lotax_decap_state';

function errorPage(message) {
  return new Response(
    `<!doctype html><html lang="tr"><meta charset="utf-8"><title>Giriş hatası</title><body><pre>${String(
      message,
    )
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')}</pre></body></html>`,
    {
      status: 500,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    },
  );
}

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return errorPage('GITHUB_CLIENT_ID tanımlı değil. Cloudflare Pages > Environment variables bölümünü kontrol edin.');
  }

  const url = new URL(request.url);
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const state = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  const redirectUri = 'https://lotax-tools.pages.dev/api/callback';
  const scope = url.searchParams.get('scope') || 'repo';

  const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
  authorizeUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authorizeUrl.searchParams.set('redirect_uri', redirectUri);
  authorizeUrl.searchParams.set('scope', scope);
  authorizeUrl.searchParams.set('state', state);

  const secure = url.protocol === 'https:' ? 'Secure; ' : '';
  const cookie = `${STATE_COOKIE}=${state}; Path=/api; HttpOnly; ${secure}SameSite=Lax; Max-Age=600`;

  return new Response(null, {
    status: 302,
    headers: {
      location: authorizeUrl.href,
      'set-cookie': cookie,
      'cache-control': 'no-store',
    },
  });
}
