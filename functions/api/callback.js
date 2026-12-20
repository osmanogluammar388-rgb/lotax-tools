const STATE_COOKIE = 'lotax_decap_state';

function renderBody(status, content) {
  return `<!doctype html>
<html lang="tr">
  <head><meta charset="utf-8"><title>GitHub yetkilendirmesi</title></head>
  <body>
    <script>
      const receiveMessage = (message) => {
        if (message.source !== window.opener) return;
        window.opener.postMessage(
          'authorization:github:${status}:${JSON.stringify(content)}',
          message.origin,
        );
        window.removeEventListener('message', receiveMessage, false);
      };
      window.addEventListener('message', receiveMessage, false);
      window.opener.postMessage('authorizing:github', '*');
    </script>
  </body>
</html>`;
}

function page(status, content, clearCookie) {
  const headers = {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
  };
  if (clearCookie) headers['set-cookie'] = clearCookie;
  return new Response(renderBody(status, content), { status: 200, headers });
}

function readCookie(request, name) {
  const raw = request.headers.get('cookie') || '';
  const prefix = `${name}=`;
  const found = raw.split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return found ? found.slice(prefix.length) : '';
}

function cleanOrigin(value) {
  if (!value) return '';
  try {
    const u = new URL(String(value));
    return `${u.protocol}//${u.host}`;
  } catch {
    return '';
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const siteOrigin = cleanOrigin(env.SITE_URL) || url.origin;
  const clearCookie = `${STATE_COOKIE}=; Path=/api; HttpOnly; Max-Age=0`;

  const expectedState = readCookie(request, STATE_COOKIE);
  const state = url.searchParams.get('state') || '';
  if (!expectedState || state !== expectedState) {
    return page('error', { message: 'Güvenlik doğrulaması başarısız (state eşleşmiyor). Lütfen tekrar deneyin.' }, clearCookie);
  }

  const code = url.searchParams.get('code');
  if (!code) {
    return page('error', { message: url.searchParams.get('error_description') || 'GitHub yetkilendirme kodu alınamadı.' }, clearCookie);
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return page('error', { message: 'GitHub OAuth bilgileri tanımlı değil.' }, clearCookie);
  }

  const redirectUri = `${siteOrigin}/api/callback`;
  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'user-agent': 'lotax-decap-cms',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        redirect_uri: redirectUri,
        code,
      }),
    });

    const data = await tokenResponse.json();
    if (!tokenResponse.ok || !data.access_token) {
      return page('error', { message: data.error_description || 'GitHub erişim belirteci alınamadı.' }, clearCookie);
    }

    return page('success', { token: data.access_token, provider: 'github' }, clearCookie);
  } catch (error) {
    return page('error', { message: error instanceof Error ? error.message : 'OAuth işlemi başarısız.' }, clearCookie);
  }
}
