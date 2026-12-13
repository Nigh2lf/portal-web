"use server";

import { getRepository } from "@/lib/api";
import type { Neighborhood } from "@/lib/api/types";
import { getPortal } from "@/lib/tenant/get-portal";

/**
 * Bairros com imóveis de uma cidade (substitui `AjaxAtualizarBairro.php`).
 * Com `advertiserId`, restringe aos bairros em que o anunciante tem imóveis
 * (busca do hotsite).
 */
export async function fetchNeighborhoods(citySlug: string, advertiserId?: string): Promise<Neighborhood[]> {
  if (!citySlug) return [];
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.listNeighborhoods({ citySlug, portalId: portal.id, advertiserId, withProperties: true });
}

/** Registra clique em "Ver telefone" / WhatsApp (substitui `AjaxIncrementoTelefone.php`). */
export async function recordClick(input: {
  propertyId?: string;
  advertiserId: string;
  type: "telefone" | "whatsapp";
}): Promise<void> {
  if (!input.advertiserId) return;
  const repo = await getRepository();
  await repo.recordClick(input);
}
