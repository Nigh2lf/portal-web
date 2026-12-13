import "server-only";

import { cookies } from "next/headers";

export const FAVORITES_COOKIE = "favoritos";
const DURATION = 60 * 60 * 24 * 30;

/** Favoritos de visitante anônimo: lista de ids no cookie (legado usava 3 dias; aqui 30). */
export async function readFavorites(): Promise<string[]> {
  const jar = await cookies();
  const raw = jar.get(FAVORITES_COOKIE)?.value;
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string").slice(0, 100) : [];
  } catch {
    return [];
  }
}

export async function saveFavorites(ids: string[]) {
  const jar = await cookies();
  jar.set(FAVORITES_COOKIE, JSON.stringify([...new Set(ids)].slice(0, 100)), {
    path: "/",
    sameSite: "lax",
    maxAge: DURATION,
  });
}
