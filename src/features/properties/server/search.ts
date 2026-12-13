import "server-only";

import { cache } from "react";
import { getRepository } from "@/lib/api";
import type { Neighborhood, SearchFilters, SearchResult, City, PropertyType, Portal } from "@/lib/api/types";
import { type SearchParamsLike, searchLink } from "@/lib/search/filters";

/**
 * Busca memoizada por request: `generateMetadata` e a página pedem o mesmo
 * resultado e o repositório é chamado uma única vez.
 */
const searchMemo = cache(async (portalId: string, filtersJson: string): Promise<SearchResult> => {
  const repo = await getRepository();
  return repo.searchProperties(portalId, JSON.parse(filtersJson) as SearchFilters);
});

export function searchProperties(portalId: string, filters: SearchFilters) {
  return searchMemo(portalId, JSON.stringify(filters));
}

export interface SearchData {
  result: SearchResult;
  types: PropertyType[];
  cities: City[];
  neighborhoods: Neighborhood[];
  defaultCitySlug: string;
}

/** Resultado + catálogos necessários para a UI de filtros. */
export async function loadSearch(
  portal: Portal,
  filters: SearchFilters,
  opts: { advertiserId?: string } = {},
): Promise<SearchData> {
  const repo = await getRepository();
  const [result, types, cities] = await Promise.all([
    searchProperties(portal.id, filters),
    repo.listTypes(),
    repo.listCities(portal.id),
  ]);
  const defaultCitySlug =
    cities.find((c) => c.id === portal.main_city_id)?.slug ?? cities[0]?.slug ?? "";
  // Bairros sem cidade (links antigos) usam a cidade principal, como a API faz na busca.
  const citySlug =
    filters.city ?? (portal.show_city && !filters.neighborhoods?.length ? undefined : defaultCitySlug);
  const neighborhoods = citySlug
    ? await repo.listNeighborhoods({
        citySlug,
        portalId: portal.id,
        advertiserId: opts.advertiserId,
        withProperties: true,
      })
    : [];
  return { result, types, cities, neighborhoods, defaultCitySlug };
}

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/**
 * URLs do legado chegam com ids numéricos (`tipo_id`, `cidade_id`, `bairro_id`)
 * via redirect 301. Converte para slugs e devolve a URL limpa, ou null se não
 * há nada a converter.
 */
export async function resolveLegacyIds(
  sp: SearchParamsLike,
  portalId: string,
  filters: SearchFilters,
): Promise<string | null> {
  const typeId = first(sp.tipo_id);
  const cityId = first(sp.cidade_id);
  const neighborhoodId = first(sp.bairro_id);
  if (!typeId && !cityId && !neighborhoodId) return null;

  const repo = await getRepository();
  const [types, cities] = await Promise.all([repo.listTypes(), repo.listCities(portalId)]);
  const nextItems: Partial<SearchFilters> = { ...filters, page: 1 };

  if (typeId) {
    const type = types.find((t) => t.id === typeId);
    nextItems.types = type ? [type.slug] : filters.types;
  }
  if (cityId) nextItems.city = cities.find((c) => c.id === cityId)?.slug ?? filters.city;
  if (neighborhoodId) {
    const neighborhoods = await repo.listNeighborhoods({ portalId });
    const neighborhood = neighborhoods.find((b) => b.id === neighborhoodId);
    if (neighborhood) {
      nextItems.neighborhoods = [neighborhood.slug];
      nextItems.city = cities.find((c) => c.id === neighborhood.city_id)?.slug ?? nextItems.city;
    }
  }
  return searchLink(nextItems);
}
