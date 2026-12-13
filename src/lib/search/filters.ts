import type { SearchFilters, Goal, Sorting } from "@/lib/api/types";

export const GOALS: Array<{ value: Goal; label: string; titleLabel: string; shortLabel: string }> = [
  { value: "comprar", label: "Comprar", titleLabel: "à venda", shortLabel: "Venda" },
  { value: "alugar", label: "Alugar", titleLabel: "para alugar", shortLabel: "Aluguel" },
  { value: "temporada", label: "Temporada", titleLabel: "para temporada", shortLabel: "Temporada" },
];

export const SORTINGS: Array<{ value: Sorting; label: string }> = [
  { value: "recentes", label: "Mais recentes" },
  { value: "menor_preco", label: "Menor preço" },
  { value: "maior_preco", label: "Maior preço" },
];

export const PER_PAGE = 30;

export type SearchParamsLike = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/** `?bairro=a,b` ou `?bairro=a&bairro=b`, sem repetidos. */
function list(v: string | string[] | undefined) {
  const parts = (Array.isArray(v) ? v : v ? [v] : [])
    .flatMap((x) => x.split(","))
    .map((x) => x.trim())
    .filter(Boolean);
  return [...new Set(parts)].slice(0, 20);
}

function number(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v.replace(/\D/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** `?quartos=1,2,6` → [1, 2, 4]: acima de 4 vira "4+" (links antigos com `vagas=6`). */
function counts(v: string | string[] | undefined) {
  const values = (Array.isArray(v) ? v : v ? v.split(",") : [])
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1)
    .map((n) => Math.min(n, 4));
  return [...new Set(values)].sort();
}

/** Converte `searchParams` (e segmentos de rota) nos filtros tipados da busca. */
export function parseFilters(sp: SearchParamsLike, segments: Partial<SearchFilters> = {}): SearchFilters {
  const goal = (first(sp.objetivo) as Goal) || segments.goal || "comprar";
  const bedrooms = counts(sp.quartos);
  const parkingSpaces = counts(sp.vagas);
  const condo = first(sp.condominio);
  const types = list(sp.tipo);
  const neighborhoods = list(sp.bairro);
  return {
    goal: GOALS.some((o) => o.value === goal) ? goal : "comprar",
    types: types.length ? types : segments.types,
    city: first(sp.cidade) || segments.city,
    neighborhoods: neighborhoods.length ? neighborhoods : segments.neighborhoods,
    condo: condo === "dentro" || condo === "fora" ? condo : undefined,
    bedrooms: bedrooms.length ? bedrooms : undefined,
    parking_spaces: parkingSpaces.length ? parkingSpaces : undefined,
    min_value: number(first(sp.valor_min)),
    max_value: number(first(sp.valor_max)),
    area_min: number(first(sp.area_min)),
    area_max: number(first(sp.area_max)),
    code: first(sp.codigo)?.trim() || undefined,
    advertiser: first(sp.anunciante) || segments.advertiser,
    sorting: (SORTINGS.some((o) => o.value === first(sp.ordenacao))
      ? first(sp.ordenacao)
      : "recentes") as Sorting,
    page: Math.max(1, number(first(sp.pagina)) ?? 1),
    per_page: PER_PAGE,
  };
}

/** Gera a query string de uma busca, omitindo valores padrão. */
export function filtersToQuery(f: Partial<SearchFilters>): string {
  const q = new URLSearchParams();
  if (f.goal && f.goal !== "comprar") q.set("objetivo", f.goal);
  if (f.types?.length) q.set("tipo", f.types.join(","));
  if (f.city) q.set("cidade", f.city);
  if (f.neighborhoods?.length) q.set("bairro", f.neighborhoods.join(","));
  if (f.condo) q.set("condominio", f.condo);
  if (f.bedrooms?.length) q.set("quartos", f.bedrooms.join(","));
  if (f.parking_spaces?.length) q.set("vagas", f.parking_spaces.join(","));
  if (f.min_value) q.set("valor_min", String(f.min_value));
  if (f.max_value) q.set("valor_max", String(f.max_value));
  if (f.area_min) q.set("area_min", String(f.area_min));
  if (f.area_max) q.set("area_max", String(f.area_max));
  if (f.code) q.set("codigo", f.code);
  if (f.advertiser) q.set("anunciante", f.advertiser);
  if (f.sorting && f.sorting !== "recentes") q.set("ordenacao", f.sorting);
  if (f.page && f.page > 1) q.set("pagina", String(f.page));
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function searchLink(f: Partial<SearchFilters>, base = "/imoveis") {
  return `${base}${filtersToQuery(f)}`;
}

/** Degraus do slider de preço (não linear, como no legado). */
export function priceSteps(goal: Goal, max: number) {
  if (goal === "comprar") {
    const base = [
      0, 100000, 200000, 300000, 400000, 500000, 650000, 800000, 1000000, 1500000, 2000000, 3000000, 5000000,
      10000000,
    ];
    return base.filter((v) => v <= Math.max(max, 1000000)).concat(max > 10000000 ? [max] : []);
  }
  if (goal === "alugar")
    return [0, 500, 1000, 1500, 2000, 3000, 4000, 5000, 7500, 10000, 15000, 20000, 30000];
  return [0, 200, 400, 600, 800, 1000, 1500, 2000, 3000, 5000, 10000];
}
