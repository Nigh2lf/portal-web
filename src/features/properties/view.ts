import "server-only";

import { cookies } from "next/headers";
import { VIEW_COOKIE, DEFAULT_VIEW, type PropertiesView } from "./view-config";

export { VIEW_COOKIE as VISAO_COOKIE, DEFAULT_VIEW as VISAO_PADRAO, type PropertiesView as VisaoImoveis } from "./view-config";

/** Preferência do visitante para a listagem de imóveis: grade (padrão) ou um por linha. */
export async function readView(): Promise<PropertiesView> {
  const jar = await cookies();
  const v = jar.get(VIEW_COOKIE)?.value;
  return v === "lista" ? "lista" : DEFAULT_VIEW;
}
