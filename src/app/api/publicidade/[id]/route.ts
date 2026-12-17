import type { NextRequest } from "next/server";
import { getRepository } from "@/lib/api";

/**
 * Clique em banner publicitário (paridade com `PublicidadeRedirect.php`):
 * registra o clique e redireciona para o link do anúncio (ou para a home).
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/publicidade/[id]">) {
  const { id } = await ctx.params;
  const repo = await getRepository();
  let destination: string | null = null;
  try {
    destination = await repo.recordAdvertisementClick(id);
  } catch {
    destination = null;
  }
  // Home com Location relativo: atrás do nginx, a origem de `request` é `localhost:3000`.
  const location = destination && URL.canParse(destination) ? new URL(destination).toString() : "/";
  return new Response(null, { status: 302, headers: { Location: location } });
}
