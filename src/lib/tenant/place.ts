import type { Portal } from "@/lib/api/types";

/** Região dos portais sem cidade principal (mesmo texto de `NO_MAIN_CITY_REGION` na API). */
export const NO_MAIN_CITY_REGION = "Região Serrana do RJ";
export const NO_MAIN_CITY_UF = "RJ";

type PortalPlace = Pick<Portal, "main_city_id" | "main_city_name">;

/** Preposição antes do lugar: "em Petrópolis" / "na Região Serrana do RJ", "de Petrópolis" / "da Região Serrana do RJ". */
export function placePreposition(portal: PortalPlace, base: "em" | "de" = "em") {
  if (portal.main_city_id) return base;
  return base === "em" ? "na" : "da";
}

/**
 * "em Petrópolis e região" / "na Região Serrana do RJ".
 * `cityComplement` (ex.: " e região", " e arredores") só entra quando há cidade: a região já é o entorno.
 */
export function inPlace(portal: PortalPlace, cityComplement = "") {
  return `${placePreposition(portal, "em")} ${portal.main_city_name}${portal.main_city_id ? cityComplement : ""}`;
}

/** "de Petrópolis e região" / "da Região Serrana do RJ". */
export function ofPlace(portal: PortalPlace, cityComplement = "") {
  return `${placePreposition(portal, "de")} ${portal.main_city_name}${portal.main_city_id ? cityComplement : ""}`;
}
