import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { getRepository } from "@/lib/api";
import type { Portal } from "@/lib/api/types";
import { DEFAULT_PORTAL } from "./domains";

const PORTAL_HEADER = "x-portal-slug";

/** Portal da requisição atual (definido pelo `proxy.ts`). Memoizado por request. */
export const getPortal = cache(async (): Promise<Portal> => {
  const h = await headers();
  const slug = h.get(PORTAL_HEADER) ?? DEFAULT_PORTAL;
  const repo = await getRepository();
  // O portal padrão pode não existir neste ambiente; aí vale o primeiro cadastrado.
  const portal = (await repo.getPortalBySlug(slug)) ?? (await repo.getPortalBySlug(DEFAULT_PORTAL)) ?? (await repo.listPortals())[0];
  if (!portal) throw new Error("Nenhum portal configurado");
  return portal;
});

export function absoluteUrl(portal: Portal, path = "/") {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${portal.domain}`;
  return new URL(path, base).toString();
}
