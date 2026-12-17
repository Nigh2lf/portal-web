import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_PORTAL, normalizeHost, slugByHost, isValidSlug } from "@/lib/tenant/domains";
import { LEGACY_REDIRECTS, resolveLegacyRedirect } from "@/config/redirects";

export const PORTAL_HEADER = "x-portal-slug";
export const PORTAL_COOKIE = "portal";
const ACCESS_COOKIE = "access";
const REFRESH_COOKIE = "refresh";
const RENEWAL_MARGIN_MS = 120_000;
const API_BASE_URL = (process.env.API_BASE_URL ?? "http://localhost:8000/api/v1").replace(/\/$/, "");

function expiresAt(token: string | undefined) {
  if (!token) return 0;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]!.replace(/-/g, "+").replace(/_/g, "/"))) as {
      exp?: number;
    };
    return (payload.exp ?? 0) * 1000;
  } catch {
    return 0;
  }
}

/** IP do visitante para a API (mesma regra de `lib/api/visitor-headers.ts`, que não roda no proxy). */
function visitorIpHeaders(request: NextRequest): Record<string, string> {
  const secret = process.env.API_PROXY_SECRET;
  if (!secret) return {};
  const forwarded = (request.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const ip = (request.headers.get("x-real-ip") ?? forwarded.at(-1) ?? "").trim();
  return ip ? { "X-Visitor-Ip": ip, "X-Site-Proxy-Secret": secret } : {};
}

/**
 * Renova o access token do anunciante (modo API) quando está perto de expirar,
 * gravando os cookies na resposta. Falha silenciosa: a página vai pedir login.
 */
async function renewSession(request: NextRequest, response: NextResponse) {
  if ((process.env.DATA_SOURCE ?? "mock") !== "api") return response;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh || expiresAt(access) > Date.now() + RENEWAL_MARGIN_MS) return response;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...visitorIpHeaders(request) },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    });
    if (!res.ok) {
      response.cookies.delete(ACCESS_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
      return response;
    }
    const tokens = (await res.json()) as { access: string; refresh?: string };
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set(ACCESS_COOKIE, tokens.access, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      expires: new Date(expiresAt(tokens.access) || Date.now() + 3_600_000),
    });
    if (tokens.refresh)
      response.cookies.set(REFRESH_COOKIE, tokens.refresh, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    response.headers.set("x-access-renewed", "1");
  } catch {
    // API fora do ar: segue sem renovar.
  }
  return response;
}

/**
 * Host que o visitante acessou. Quando uma server action termina em `redirect()`, o Next busca a
 * página de destino chamando a si mesmo em `localhost:<porta>`; o domínio real vem só no
 * `x-forwarded-host`. Fora desse caso vale o `Host`, que o nginx garante (o outro é forjável).
 */
function visitedHost(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (normalizeHost(host) !== "localhost") return host;
  return request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || host;
}

/**
 * Resolve o portal (tenant) pela host da requisição. Em localhost ou host
 * desconhecido, usa `?portal=` ou o cookie `portal`, com fallback no padrão.
 * O slug segue no header `x-portal-slug` e é lido por `getPortal()`.
 */
export async function proxy(request: NextRequest) {
  const url = request.nextUrl;

  const legacy = resolveLegacyRedirect(url.pathname);
  if (legacy) return NextResponse.redirect(new URL(legacy, url), 301);

  const byHost = await slugByHost(visitedHost(request));
  const byQuery = url.searchParams.get("portal");
  const byCookie = request.cookies.get(PORTAL_COOKIE)?.value;

  // `?portal=` e o cookie só valem fora dos domínios dos portais (localhost, Railway).
  // Slug inexistente cai no portal padrão em `getPortal()`.
  const slug =
    byHost ?? (isValidSlug(byQuery) ? byQuery : isValidSlug(byCookie) ? byCookie : DEFAULT_PORTAL);

  const headers = new Headers(request.headers);
  headers.set(PORTAL_HEADER, slug);

  if (isValidSlug(byQuery) && !byHost) {
    url.searchParams.delete("portal");
    const res = NextResponse.redirect(url);
    res.cookies.set(PORTAL_COOKIE, byQuery, { path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  }

  return renewSession(request, NextResponse.next({ request: { headers } }));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logos/|portais/|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt|xml)$).*)",
    // Gerados por portal: precisam do tenant, apesar da extensão excluída acima.
    "/robots.txt",
    "/sitemap.xml",
  ],
};

export { LEGACY_REDIRECTS as REDIRECTS_LEGADO };
