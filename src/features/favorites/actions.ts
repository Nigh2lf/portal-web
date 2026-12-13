"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/lib/api/types";
import { saveFavorites, readFavorites } from "@/lib/favorites/cookie";

/**
 * Adiciona/remove um imóvel dos favoritos (cookie do visitante, como
 * `FavoritoAcoes.php`). Devolve o novo estado: `favorito: true` se passou a ser favorito.
 */
export async function toggleFavorite(propertyId: string): Promise<ActionResult<{ favorite: boolean; total: number }>> {
  if (!propertyId) return { ok: false, message: "Imóvel inválido." };
  const current = await readFavorites();
  const alreadyFavorite = current.includes(propertyId);
  const nextItems = alreadyFavorite ? current.filter((id) => id !== propertyId) : [...current, propertyId];
  await saveFavorites(nextItems);
  revalidatePath("/favoritos");
  return {
    ok: true,
    message: alreadyFavorite ? "Imóvel removido dos favoritos." : "Imóvel salvo nos favoritos.",
    data: { favorite: !alreadyFavorite, total: nextItems.length },
  };
}

export async function clearFavorites(): Promise<ActionResult> {
  await saveFavorites([]);
  revalidatePath("/favoritos");
  return { ok: true, message: "Lista de favoritos limpa." };
}
