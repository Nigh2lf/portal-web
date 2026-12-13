import "server-only";

import { createHash } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getRepository } from "@/lib/api";
import type { UserSession } from "@/lib/api/types";

export const SESSION_COOKIE = "sessao";
export const ACCESS_COOKIE = "access";
export const REFRESH_COOKIE = "refresh";
const MOCK_DURATION = 60 * 60 * 24 * 7;
const REFRESH_DURATION = 60 * 60 * 24 * 30;

export const apiMode = () => (process.env.DATA_SOURCE ?? "mock") === "api";

/** Convenção do backend: o front envia a senha como MD5 hex maiúsculo. */
export function hashPassword(password: string) {
  return createHash("md5").update(password, "utf8").digest("hex").toUpperCase();
}

function expiration(jwt: string) {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1]!, "base64url").toString("utf8")) as { exp?: number };
    return payload.exp ? new Date(payload.exp * 1000) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Sessão do anunciante. Modo mock: cookie `sessao` com o id do anunciante.
 * Modo API: JWT em cookies httpOnly (`access`/`refresh`); o `proxy.ts`
 * renova o access antes de expirar. Memoizada por request.
 */
export const getSession = cache(async (): Promise<UserSession | null> => {
  const jar = await cookies();
  const repo = await getRepository();
  if (apiMode()) {
    const access = jar.get(ACCESS_COOKIE)?.value ?? null;
    if (!access) return null;
    return repo.getCurrentSession(access, null);
  }
  const id = jar.get(SESSION_COOKIE)?.value;
  return id ? repo.getSessionByAdvertiser(id) : null;
});

export async function requireSession(next?: string): Promise<UserSession> {
  const session = await getSession();
  if (!session) redirect(`/anunciar${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  return session;
}

/** Access token atual (modo API), para o repositório HTTP chamar a área do anunciante. */
export async function getAccessToken() {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}

export async function startSession(session: UserSession) {
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  if (apiMode() && session.tokens) {
    jar.set(ACCESS_COOKIE, session.tokens.access, { httpOnly: true, sameSite: "lax", secure, path: "/", expires: expiration(session.tokens.access) });
    jar.set(REFRESH_COOKIE, session.tokens.refresh, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: REFRESH_DURATION });
    return;
  }
  jar.set(SESSION_COOKIE, session.advertiser_id, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: MOCK_DURATION });
}

export async function endSession() {
  const jar = await cookies();
  if (apiMode()) {
    const refresh = jar.get(REFRESH_COOKIE)?.value ?? null;
    const repo = await getRepository();
    await repo.endSession(refresh).catch(() => undefined);
    jar.delete(ACCESS_COOKIE);
    jar.delete(REFRESH_COOKIE);
  }
  jar.delete(SESSION_COOKIE);
}
