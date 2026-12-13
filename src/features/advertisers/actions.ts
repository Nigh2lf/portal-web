"use server";

import { getRepository } from "@/lib/api";
import type { ActionResult } from "@/lib/api/types";

/** Registra o clique em "Ver telefone" / WhatsApp do card de anunciante (paridade com `AjaxIncrementoTelefone.php`). */
export async function recordAdvertiserClick(advertiserId: string, type: "telefone" | "whatsapp" = "telefone"): Promise<ActionResult> {
  if (!advertiserId) return { ok: false, message: "Anunciante inválido." };
  const repo = await getRepository();
  await repo.recordClick({ advertiserId, type });
  return { ok: true };
}
