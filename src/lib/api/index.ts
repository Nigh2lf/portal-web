import "server-only";

import type { PortalRepository } from "./repository";

export type { PortalRepository, PropertyDetail as ImovelDetalhe, MyPropertiesFilters as FiltrosMeusImoveis } from "./repository";
export * from "./types";

let instance: PortalRepository | null = null;

/**
 * Ponto único de acesso a dados. `DATA_SOURCE=api` (produção) usa a API Django para
 * tudo; `DATA_SOURCE=mock` (padrão quando a variável falta) usa os dados em memória de
 * `src/mocks`, para desenvolver o front sem a API.
 */
export async function getRepository(): Promise<PortalRepository> {
  if (instance) return instance;
  if ((process.env.DATA_SOURCE ?? "mock") === "api") {
    const { HttpRepository } = await import("./http-repository");
    instance = new HttpRepository((process.env.API_BASE_URL ?? "http://localhost:8000/api/v1").replace(/\/$/, ""));
  } else {
    const { MockRepository } = await import("@/mocks/repository");
    instance = new MockRepository();
  }
  return instance;
}
