const STATE_COOKIE = 'lotax_decap_state';

function renderBody(status, content) {
  return `<!doctype html>
<html lang="tr">
  <head><meta charset="utf-8"><title>GitHub yetkilendirmesi</title></head>
  <body>
    <script>
      const receiveMessage = (message) => {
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
  const match = raw.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : '';
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const secure = url.protocol === 'https:' ? 'Secure; ' : '';
  const clearCookie = `${STATE_COOKIE}=; Path=/api; HttpOnly; ${secure}SameSite=Lax; Max-Age=0`;

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return page(
      'error',
      { message: 'GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET tanımlı değil.' },
      clearCookie,
    );
  }

  const state = url.searchParams.get('state') || '';
  const savedState = readCookie(request, STATE_COOKIE);
  if (!savedState || savedState !== state) {
    return page('error', { message: 'Güvenlik doğrulaması başarısız (state eşleşmedi).' }, clearCookie);
  }

  const code = url.searchParams.get('code') || '';
  if (!code) {
    return page('error', { message: 'GitHub yetkilendirme kodu alınamadı.' }, clearCookie);
  }

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'lotax-decap-oauth',
        accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: 'https://lotax-tools.pages.dev/api/callback',
      }),
    });
    const result = await response.json();

    if (result.error || !result.access_token) {
      return page(
        'error',
        {
          message:
            result.error_description ||
            result.error ||
            'GitHub erişim tokunu alınamadı.',
        },
        clearCookie,
      );
    }

    return page(
      'success',
      { token: result.access_token, provider: 'github' },
      clearCookie,
    );
  } catch (error) {
    return page('error', { message: error?.message || 'Bilinmeyen OAuth hatası.' }, clearCookie);
  }
}
