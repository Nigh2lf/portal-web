import type { Property, Goal, ContactPreference } from "@/lib/api/types";
import type { MyPropertiesFilters } from "@/lib/api/repository";

export type SearchParamsLike = Record<string, string | string[] | undefined>;

export function first(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s ? s : undefined;
}

export function pageFrom(sp: SearchParamsLike) {
  const n = Number(first(sp.pagina));
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

// ---------------------------------------------------------------- datas
const TZ = "America/Sao_Paulo";

/** Data "YYYY-MM-DD" no fuso do portal. */
export function dataISO(d: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const pick = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

export function todayISO() {
  return dataISO();
}

export function daysAgoISO(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return dataISO(d);
}

export function startOfMonthISO(monthOffset = 0) {
  const [year, month] = todayISO().split("-").map(Number) as [number, number, number];
  const d = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
  return d.toISOString().slice(0, 10);
}

export function endOfMonthISO(monthOffset = 0) {
  const [year, month] = todayISO().split("-").map(Number) as [number, number, number];
  const d = new Date(Date.UTC(year, month + monthOffset, 0));
  return d.toISOString().slice(0, 10);
}

const RE_DATA = /^\d{4}-\d{2}-\d{2}$/;
export function validDate(v: string | undefined): string | undefined {
  if (!v || !RE_DATA.test(v)) return undefined;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? undefined : v;
}

/** Período (inicio, fim) lido da URL com padrão; garante inicio <= fim. */
export function periodFrom(sp: SearchParamsLike, fallback: { start: string; end: string }) {
  let start = validDate(first(sp.inicio)) ?? fallback.start;
  let end = validDate(first(sp.fim)) ?? fallback.end;
  if (start > end) [start, end] = [end, start];
  return { start, end };
}

export function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: TZ }).format(new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso));
}

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
}

export function formatShortMonth(yearMonth: string) {
  const [year, month] = yearMonth.split("-").map(Number) as [number, number];
  return new Intl.DateTimeFormat("pt-BR", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1))).replace(".", "");
}

// ---------------------------------------------------------------- imóveis
export const PANEL_PER_PAGE = 12;

export const PROPERTY_STATUS = ["ativo", "inativo", "rascunho"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUS)[number];

export function myPropertiesFiltersFrom(sp: SearchParamsLike): MyPropertiesFilters {
  const goal = first(sp.objetivo);
  const status = first(sp.status);
  return {
    search: first(sp.busca)?.slice(0, 80),
    goal: goal && ["comprar", "alugar", "temporada"].includes(goal) ? (goal as Goal) : undefined,
    status: status && (PROPERTY_STATUS as readonly string[]).includes(status) ? (status as PropertyStatus) : undefined,
    type: first(sp.tipo),
    city: first(sp.cidade),
    page: pageFrom(sp),
    per_page: PANEL_PER_PAGE,
  };
}

export function queryFrom(params: Record<string, string | number | undefined | null>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function propertyStatus(i: Pick<Property, "active" | "status">): PropertyStatus {
  if (i.status === "rascunho") return "rascunho";
  return i.active ? "ativo" : "inativo";
}

export function linkPreview(i: Pick<Property, "slug">) {
  return `/imovel/${i.slug}?preview=1`;
}

/** Ids `legado-123` vêm dos redirects do site antigo e não existem na API nova. */
export function isLegacyId(id: string) {
  return /^legado-\d+$/i.test(id);
}

export const PREFERENCE_LABELS: Record<ContactPreference, string> = {
  whatsapp: "WhatsApp",
  telefone: "Telefone",
  email: "E-mail",
};

export const GOAL_LABEL: Record<Goal, string> = {
  comprar: "Comprar",
  alugar: "Alugar",
  temporada: "Temporada",
};

export const RESOURCE_LABEL = {
  financiamento: "Financiamento",
  a_vista: "À vista",
  fgts: "FGTS",
  permuta: "Permuta",
} as const;

export function percentage(part: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}
