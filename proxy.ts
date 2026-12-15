import createMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { routing } from "./src/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export function buildCsp(nonce: string, isDev: boolean): string {
  return `
    default-src 'none';
    script-src 'strict-dynamic' 'nonce-${nonce}' ${isDev ? "'unsafe-eval'" : ""} https://cdn.nav.no;
    style-src 'self' 'nonce-${nonce}' 'unsafe-hashes' 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=' https://cdn.nav.no;
    style-src-attr 'unsafe-inline' https://cdn.nav.no;
    connect-src 'self' https://cdn.nav.no https://telemetry.nav.no https://reops-event-proxy.nav.no https://reops-event-proxy.ekstern.dev.nav.no;
    img-src 'self' blob: data:;
    font-src https://cdn.nav.no;
    base-uri 'self';
    form-action 'self' https://telemetry.nav.no;
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, " ")
    .trim();
}

export default function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  // Next.js reads the nonce from the request CSP header and applies it to its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  // next-intl copies request.headers into the forwarded request.
  const response = handleI18nRouting(new NextRequest(request, { headers: requestHeaders }));
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
