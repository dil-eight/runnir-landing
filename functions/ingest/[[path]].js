// Relays the website's PostHog requests through our own domain (the page sets api_host to "/ingest"),
// so browser extensions that block posthog.com do not drop them. Replaces the old Vercel rewrites.
// Cloudflare Pages runs this as a Pages Function; set POSTHOG_HOST to the EU host if the project is there.

const DEFAULT_HOST = "https://us.i.posthog.com";

/** @param {{ request: Request, env: { POSTHOG_HOST?: string } }} context */
export async function onRequest({ request, env }) {
  const host = (env.POSTHOG_HOST || DEFAULT_HOST).replace(/\/$/, "");
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/ingest/, "") || "/";
  const isAsset = path.startsWith("/static/");
  const target = `${isAsset ? host.replace(".i.posthog.com", "-assets.i.posthog.com") : host}${path}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("cookie");
  headers.set("X-Forwarded-For", request.headers.get("CF-Connecting-IP") || "");

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(target, { method: request.method, headers, body: hasBody ? request.body : undefined });

  const response = new Response(upstream.body, upstream);
  response.headers.delete("set-cookie");
  return response;
}
