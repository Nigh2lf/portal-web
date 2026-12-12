import "server-only";

import { headers } from "next/headers";

/**
 * Cabeçalhos com o IP do visitante para as chamadas que o servidor do site faz à API.
 *
 * Sem eles a API veria sempre o IP do próprio site, e o throttle de login, de
 * "esqueci minha senha" e dos formulários valeria para todos os visitantes juntos.
 * A API só aceita o IP com o segredo `API_PROXY_SECRET` (= `SITE_PROXY_SECRET` lá).
 *
 * O IP vem do `X-Real-IP` que o nginx grava; na falta dele, do último item do
 * `X-Forwarded-For` (o que o nginx acrescentou). O primeiro item é o que o visitante
 * mandou e pode ser forjado.
 */
export async function visitorHeaders(): Promise<Record<string, string>> {
  const secret = process.env.API_PROXY_SECRET;
  if (!secret) return {};
  try {
    const h = await headers();
    const forwarded = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const ip = (h.get("x-real-ip") ?? forwarded.at(-1) ?? "").trim();
    return ip ? { "X-Visitor-Ip": ip, "X-Site-Proxy-Secret": secret } : {};
  } catch {
    // Fora de uma requisição (build, sitemap estático): segue sem o IP.
    return {};
  }
}
