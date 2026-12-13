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
 *
 * Junto vão a página de origem e o navegador do visitante, que a API grava nos leads
 * (auditoria no admin); sem eles ficariam os do servidor do site.
 */
export async function visitorHeaders(): Promise<Record<string, string>> {
  const secret = process.env.API_PROXY_SECRET;
  if (!secret) return {};
  try {
    const h = await headers();
    const forwarded = (h.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const ip = (h.get("x-real-ip") ?? forwarded.at(-1) ?? "").trim();
    if (!ip) return {};
    const out: Record<string, string> = { "X-Visitor-Ip": ip, "X-Site-Proxy-Secret": secret };
    const referer = cabecalhoSeguro(h.get("referer"), 2000);
    const userAgent = cabecalhoSeguro(h.get("user-agent"), 500);
    if (referer) out["X-Visitor-Referer"] = referer;
    if (userAgent) out["X-Visitor-User-Agent"] = userAgent;
    return out;
  } catch {
    // Fora de uma requisição (build, sitemap estático): segue sem o IP.
    return {};
  }
}

/** Valor de cabeçalho repassável: só caracteres ASCII visíveis (o `fetch` recusa os demais), com limite de tamanho. */
function cabecalhoSeguro(valor: string | null, limite: number): string {
  return (valor ?? "").replace(/[^ -~]/g, "").trim().slice(0, limite);
}
