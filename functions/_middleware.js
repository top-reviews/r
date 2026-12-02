export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (url.pathname === '/robots.txt') {
    const robotsUrl = new URL(url);
    robotsUrl.pathname = '/robots_cloudflare.txt';
    const rRes = await context.env.ASSETS.fetch(new Request(robotsUrl.toString(), context.request));
    if (rRes.status === 200) {
      const headers = new Headers(rRes.headers);
      headers.set('Content-Type', 'text/plain; charset=utf-8');
      return new Response(rRes.body, { status: 200, statusText: 'OK', headers });
    }
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    const hubUrl = new URL(url);
    hubUrl.pathname = '/index_cloudflare';
    const hRes = await context.env.ASSETS.fetch(new Request(hubUrl.toString(), context.request));
    if (hRes.status === 200) {
      const headers = new Headers(hRes.headers);
      headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large, max-video-preview:-1');
      return new Response(hRes.body, { status: 200, statusText: 'OK', headers });
    }
  }

  if (url.pathname.endsWith('.html') && !url.pathname.endsWith('/index.html')) {
    const rewriteUrl = new URL(url);
    rewriteUrl.pathname = url.pathname.slice(0, -5);
    const assetRes = await context.env.ASSETS.fetch(new Request(rewriteUrl.toString(), context.request));
    if (assetRes.status === 200) {
      const headers = new Headers(assetRes.headers);
      headers.set('X-Robots-Tag', 'index, follow, max-image-preview:large, max-video-preview:-1');
      return new Response(assetRes.body, {
        status: 200,
        statusText: 'OK',
        headers,
      });
    }
  }
  return context.next();
}
