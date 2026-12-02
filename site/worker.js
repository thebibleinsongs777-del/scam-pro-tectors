// Static-asset Worker for Scam Pro-tectors.
// Assets are served directly; the Worker hardens every response and handles
// direct navigation to an unknown path by returning the single page.
const SECURITY_HEADERS = {
  "content-security-policy": [
    "default-src 'self'",
    "script-src 'self' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' https://cloudflareinsights.com",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; "),
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "geolocation=(), microphone=(), camera=(), payment=()",
  "cross-origin-opener-policy": "same-origin",
};

function harden(response) {
  // 304s and redirects carry no body worth rebuilding; just add the headers.
  if (response.status === 304 || response.status === 204) {
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
    return new Response(null, { status: response.status, statusText: response.statusText, headers });
  }

  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return harden(response);

    const accepts = request.headers.get("accept") || "";
    if (request.method === "GET" && accepts.includes("text/html")) {
      const url = new URL(request.url);
      url.pathname = "/index.html";
      url.search = "";
      return harden(await env.ASSETS.fetch(new Request(url.toString(), request)));
    }

    return harden(response);
  },
};
