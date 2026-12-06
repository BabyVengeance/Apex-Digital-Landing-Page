// Internal files (agent notes, audits, the knowledge base) live next to the site on disk but must
// never be served. _routes.json sends only these paths here, so normal pages never run this code.
const BLOCKED = [/^\/context(\/|$)/i, /^\/knowledge[ %]/i, /^\/docs(\/|$)/i, /\.md$/i, /^\/\.git/i];

export async function onRequest({ request, next, env }) {
  const path = new URL(request.url).pathname;
  if (!BLOCKED.some((pattern) => pattern.test(path))) return next();
  const notFound = await env.ASSETS.fetch(new URL("/404.html", request.url));
  return new Response(notFound.body, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
