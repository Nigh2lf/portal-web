import type { SearchFilters } from "@/lib/api/types";
import { GOALS } from "./filters";

interface Names {
  types?: string[];
  city?: string | null;
  neighborhoods?: string[];
  /** Lugar padrão já com a preposição: "em Petrópolis" / "na Região Serrana do RJ". */
  defaultPlace: string;
}

/** "Centro", "Centro e Bingen", "Centro, Bingen e Itaipava". */
function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

/** Até 3 bairros por nome; acima disso, "5 bairros". */
export function neighborhoodNames(names: string[]) {
  if (names.length > 3) return `${names.length} bairros`;
  return joinNames(names);
}

/** "Casa", "Casa e Apartamento", "Casa, Apartamento e Terreno"; nenhum ou mais de 3, "Imóveis". */
export function typeNames(names: string[]) {
  if (!names.length || names.length > 3) return "Imóveis";
  return joinNames(names);
}

/** Título da página de busca, no padrão do legado: "Comprar Casa em Itaipava em Petrópolis". */
export function searchTitle(f: Pick<SearchFilters, "goal">, n: Names) {
  const obj = GOALS.find((o) => o.value === f.goal)!;
  const parts = [obj.label, typeNames(n.types ?? [])];
  if (n.neighborhoods?.length) parts.push(`em ${neighborhoodNames(n.neighborhoods)}`);
  parts.push(n.city ? `em ${n.city}` : n.defaultPlace);
  return parts.join(" ");
}

export function searchDescription(title: string, total: number, portalName: string) {
  return `${title}. ${total} imóveis encontrados no ${portalName}. Casas, apartamentos, terrenos e sítios com fotos, preços e contato direto com o anunciante.`;
}
