/**
 * Converte o contrato da API Django (inglês) para os tipos do front
 * (`types.ts`, em português). Mantém as páginas iguais entre mock e API.
 */

import { GOALS, searchLink } from "@/lib/search/filters";
import { adTypeFromApi, adTypeToApi, type ApiAdType } from "@/lib/ad-type";
import type { MyPropertiesFilters } from "./repository";
import { NO_MAIN_CITY_REGION, NO_MAIN_CITY_UF } from "@/lib/tenant/place";
import type {
  Advertiser,
  AdvertiserSummary,
  Neighborhood,
  SearchFilters,
  City,
  ContactPayload,
  Tip,
  PropertyRequest,
  PropertyRequestPayload,
  MonthlyStatistic,
  PeriodStatistic,
  Property,
  PropertyPhoto,
  PropertyPayload,
  PropertySummary,
  PropertyFee,
  PropertyType,
  Amenity,
  LeadSitePayload,
  Message,
  Goal,
  Paginated,
  ProfilePayload,
  PopularSearch,
  Plan,
  Portal,
  Post,
  ContactPreference,
  Advertisement,
  ImportReport,
  AdvertisingPriceTable,
  AdvertiserType,
  PlanUsage,
} from "./types";

export interface ApiCity {
  id: string;
  name: string;
  slug: string;
  state_code: string;
}
export interface ApiNeighborhood {
  id: string;
  name: string;
  slug: string;
  city: string;
  city_slug: string;
  total?: number;
}
export interface ApiPropertyType {
  id: string;
  name: string;
  slug: string;
  is_residential: boolean;
}
export interface ApiFeature {
  id: string;
  name: string;
  slug: string;
  scope: "PROPERTY" | "CONDOMINIUM";
}
export interface ApiPortal {
  id: string;
  slug: string;
  name: string;
  domain: string;
  extra_domains: string[];
  main_city: ApiCity | null;
  cities: ApiCity[];
  combined_portals: string[];
  show_city_filter: boolean;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  about_text: string;
  facebook_url: string;
  instagram_url: string;
  ga4_measurement_id: string;
  recaptcha_site_key: string;
  logo_url: string | null;
  logo_mobile_url: string | null;
  og_image_url: string | null;
  primary_color: string;
  secondary_color: string;
  realtors_page_slug: string;
  results_per_page: number;
  menu_items: Array<{ label: string; path: string; sort_order: number }>;
  total_properties: number;
}
export interface ApiPropertyCard {
  id: string;
  reference_code: string;
  slug: string;
  title: string;
  ad_type: ApiAdType;
  property_type_name: string;
  property_type_slug: string;
  city_name: string;
  city_slug: string;
  state_code: string;
  neighborhood_name: string | null;
  neighborhood_slug: string | null;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: string | number | null;
  total_area: string | number | null;
  sale_price: string | number | null;
  rent_price: string | number | null;
  seasonal_rent_price: string | number | null;
  cover_photo_url: string | null;
  photos_count: number;
  features: string[];
  description_excerpt: string;
  advertiser_name: string;
  advertiser_slug: string | null;
  advertiser_logo_url: string | null;
  updated_at: string;
}
export interface ApiTopSearch {
  purpose: "SALE" | "RENT" | "SEASONAL";
  property_type: { name: string; slug: string };
  city: { name: string; slug: string; state_code: string };
  neighborhood: { name: string; slug: string };
  total: number;
}
export interface ApiTopNeighborhood {
  neighborhood: { id: string; name: string; slug: string };
  city: { name: string; slug: string; state_code: string };
  total: number;
}
export interface ApiBanner {
  id: string;
  home_image_url: string | null;
  inner_image_url: string | null;
}
export interface ApiAd {
  id: string;
  name: string;
  image_url: string | null;
  link_url: string;
  open_in_new_tab: boolean;
  placement_code: string;
  placement_page: "HOME" | "SEARCH" | "PROPERTY";
  placement_kind: "POPUP" | "HORIZONTAL" | "SIDEBAR";
  starts_at: string;
  ends_at: string;
}

const PURPOSE_TO_GOAL: Record<ApiTopSearch["purpose"], Goal> = { SALE: "comprar", RENT: "alugar", SEASONAL: "temporada" };

function number(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const LOGO_PLACEHOLDER = "/portais/placeholder-logo.svg";

export function mapCity(c: ApiCity): City {
  return { id: c.id, name: c.name, uf: c.state_code, slug: c.slug };
}

export function mapNeighborhood(b: ApiNeighborhood): Neighborhood {
  return { id: b.id, city_id: b.city, name: b.name, slug: b.slug, total_properties: b.total ?? 0 };
}

export function mapType(t: ApiPropertyType): PropertyType {
  return { id: t.id, name: t.name, slug: t.slug };
}

export function mapAmenity(f: ApiFeature): Amenity {
  return { id: f.id, name: f.name, scope: f.scope === "PROPERTY" ? "imovel" : "condominio" };
}

export function mapPortal(p: ApiPortal): Portal {
  const menu = [...p.menu_items].sort((a, b) => a.sort_order - b.sort_order).map((m) => ({ label: m.label, href: m.path }));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    domain: p.domain,
    domains: [p.domain, ...(p.extra_domains ?? [])],
    main_city_id: p.main_city?.id ?? null,
    main_city_name: p.main_city?.name ?? NO_MAIN_CITY_REGION,
    main_city_uf: p.main_city?.state_code ?? NO_MAIN_CITY_UF,
    city_ids: p.cities.map((c) => c.id),
    combined_portal_ids: p.combined_portals,
    show_city: p.show_city_filter,
    phone: p.phone,
    whatsapp: p.whatsapp,
    address: p.address,
    email: p.email,
    default_title: p.seo_title || p.name,
    default_description: p.seo_description || p.name,
    default_keywords: p.seo_keywords,
    about: p.about_text,
    facebook: p.facebook_url || null,
    instagram: p.instagram_url || null,
    ga4_id: p.ga4_measurement_id || null,
    recaptcha_site_key: p.recaptcha_site_key || null,
    logo_url: p.logo_url ?? LOGO_PLACEHOLDER,
    logo_width: 503,
    logo_height: 132,
    og_image_url: p.og_image_url ?? p.logo_url ?? LOGO_PLACEHOLDER,
    icons: null,
    agencies_slug: p.realtors_page_slug,
    menu: menu.length ? menu : [{ label: "Início", href: "/" }, { label: "Imóveis", href: "/imoveis" }],
    primary_color: p.primary_color || "#204860",
    secondary_color: p.secondary_color || "#0078a8",
    total_properties: p.total_properties,
  };
}

export function mapPropertySummary(c: ApiPropertyCard): PropertySummary {
  return {
    id: c.id,
    code: c.reference_code,
    slug: c.slug,
    title: c.title,
    advertiser_id: "",
    ad_type: adTypeFromApi(c.ad_type),
    type_name: c.property_type_name,
    city_name: c.city_name,
    neighborhood_name: c.neighborhood_name ?? "",
    uf: c.state_code,
    bedrooms: c.bedrooms,
    suites: c.suites,
    bathrooms: c.bathrooms,
    parking_spaces: c.parking_spaces,
    built_area: number(c.built_area),
    area_total: number(c.total_area),
    sale_price: number(c.sale_price),
    rent_price: number(c.rent_price),
    seasonal_price: number(c.seasonal_rent_price),
    main_photo_url: c.cover_photo_url,
    amenities: c.features ?? [],
    updated_at: c.updated_at,
    description_summary: c.description_excerpt,
    advertiser_name: c.advertiser_name,
    advertiser_logo_url: c.advertiser_logo_url,
    advertiser_slug: c.advertiser_slug,
    total_photos: c.photos_count,
  };
}

export function mapPopularSearch(t: ApiTopSearch): PopularSearch {
  const goal = PURPOSE_TO_GOAL[t.purpose] ?? "comprar";
  const obj = GOALS.find((o) => o.value === goal)!;
  return {
    label: `${t.property_type.name} ${obj.titleLabel} em ${t.neighborhood.name}, ${t.city.name} - ${t.city.state_code}`,
    href: searchLink({ goal, types: [t.property_type.slug], city: t.city.slug, neighborhoods: [t.neighborhood.slug] }),
    total: t.total,
  };
}

export function mapMostListedNeighborhood(t: ApiTopNeighborhood, cityId: string): { neighborhood: Neighborhood; city: City; href: string } {
  return {
    neighborhood: { id: t.neighborhood.id, city_id: cityId, name: t.neighborhood.name, slug: t.neighborhood.slug, total_properties: t.total },
    city: { id: cityId, name: t.city.name, uf: t.city.state_code, slug: t.city.slug },
    href: searchLink({ city: t.city.slug, neighborhoods: [t.neighborhood.slug] }),
  };
}

export function mapAdvertisement(a: ApiAd, portalId: string): Advertisement {
  const category: Advertisement["category"] =
    a.placement_kind === "POPUP" ? "popup_home" : a.placement_page === "SEARCH" ? "banner_lista" : a.placement_page === "PROPERTY" ? "banner_detalhe" : "banner_home";
  return {
    id: a.id,
    portal_id: portalId,
    name: a.name,
    image_url: a.image_url ?? "",
    link: a.link_url,
    new_tab: a.open_in_new_tab,
    category,
    start: a.starts_at,
    end: a.ends_at,
    active: true,
  };
}

// ---------------------------------------------------------------------------
// Busca, detalhe, anunciantes
// ---------------------------------------------------------------------------

export interface ApiRef {
  name: string;
  slug: string;
  state_code?: string;
  id?: string;
}
export interface ApiSearchResult {
  results: ApiPropertyCard[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  counters: { sale: number; rent: number; seasonal: number };
  max_price: string | number;
  applied: { property_type: ApiRef | null; property_types?: ApiRef[]; city: ApiRef | null; neighborhood: ApiRef | null; neighborhoods?: ApiRef[] };
}
export interface ApiAdvertiser {
  id: string;
  slug: string;
  type: "OWNER" | "BROKER" | "AGENCY";
  name: string;
  creci: string;
  logo_url: string | null;
  phone: string;
  phone_secondary: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  has_hotsite: boolean;
  hotsite_slug: string | null;
  total_properties: number;
  total_sale: number;
  total_rent: number;
  total_seasonal: number;
}
export interface ApiPropertyDetail {
  id: string;
  reference_code: string;
  slug: string;
  title: string;
  ad_type: ApiAdType;
  property_type: { id: string; name: string; slug: string };
  city: { id: string; name: string; slug: string; state_code: string };
  neighborhood: { id: string; name: string; slug: string } | null;
  neighborhood_name: string | null;
  state_code: string;
  is_in_condominium: boolean;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: string | number | null;
  total_area: string | number | null;
  description: string;
  features: string[];
  condominium_features: string[];
  fees: Array<{ description: string; amount: string | number; period: string; notes: string }>;
  sale_price: string | number | null;
  rent_price: string | number | null;
  seasonal_rent_price: string | number | null;
  photos: Array<{ id: string; url: string | null; thumbnail_url: string | null; sort_order: number; is_cover: boolean }>;
  advertiser: ApiAdvertiser;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface ApiRelatedLink {
  purpose: "SALE" | "RENT" | "SEASONAL";
  property_type: ApiRef;
  city: ApiRef;
  neighborhood: ApiRef | null;
}

const TYPE_FROM_API: Record<ApiAdvertiser["type"], AdvertiserType> = { OWNER: "proprietario", BROKER: "corretor", AGENCY: "imobiliaria" };
const PERIOD_LABEL: Record<string, string> = { MONTHLY: "mensal", YEARLY: "anual", ONE_TIME: "única" };

export function mapAdvertiserSummary(a: ApiAdvertiser): AdvertiserSummary {
  return {
    id: a.id,
    slug: a.slug,
    type: TYPE_FROM_API[a.type] ?? "imobiliaria",
    name: a.name,
    logo_url: a.logo_url,
    creci: a.creci || null,
    phone: a.phone,
    phone2: a.phone_secondary || null,
    whatsapp: a.whatsapp || null,
    address: a.address || null,
    email: a.email,
    site: a.website || null,
    hotsite: a.has_hotsite,
    total_properties: a.total_properties,
    totals_by_goal: { comprar: a.total_sale, alugar: a.total_rent, temporada: a.total_seasonal },
  };
}

export type ApiPhoto = ApiPropertyDetail["photos"][number];

/** Foto da API: `url` é a foto cheia, `mini_url` a miniatura (ou a própria foto, se não houver). */
export function mapPhoto(f: ApiPhoto): PropertyPhoto {
  return { id: f.id, url: f.url ?? f.thumbnail_url ?? "", mini_url: f.thumbnail_url ?? f.url ?? "", order: f.sort_order, main: f.is_cover };
}

export function mapProperty(p: ApiPropertyDetail, portalId: string): Property {
  const photos = [...p.photos]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(mapPhoto);
  const cover = photos.find((f) => f.main) ?? photos[0];
  return {
    id: p.id,
    code: p.reference_code,
    slug: p.slug,
    title: p.title,
    advertiser_id: p.advertiser.id,
    portal_id: portalId,
    active: true,
    ad_type: adTypeFromApi(p.ad_type),
    status: "publicado",
    type_id: p.property_type.id,
    type_name: p.property_type.name,
    city_id: p.city.id,
    city_name: p.city.name,
    neighborhood_id: p.neighborhood?.id ?? "",
    neighborhood_name: p.neighborhood?.name ?? p.neighborhood_name ?? "",
    uf: p.state_code,
    bedrooms: p.bedrooms,
    suites: p.suites,
    bathrooms: p.bathrooms,
    parking_spaces: p.parking_spaces,
    built_area: number(p.built_area),
    area_total: number(p.total_area),
    description: p.description,
    amenities: p.features,
    condo_amenities: p.condominium_features,
    in_condo: p.is_in_condominium,
    fees: p.fees.map((f) => ({ description: f.description, value: number(f.amount) ?? 0, note: [PERIOD_LABEL[f.period], f.notes].filter(Boolean).join(" · ") || null })),
    sale_price: number(p.sale_price),
    rent_price: number(p.rent_price),
    seasonal_price: number(p.seasonal_rent_price),
    photos,
    main_photo_url: cover?.mini_url ?? null,
    views: 0,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

export function mapRelatedLink(l: ApiRelatedLink): PopularSearch {
  const goal = PURPOSE_TO_GOAL[l.purpose] ?? "comprar";
  const obj = GOALS.find((o) => o.value === goal)!;
  const local = l.neighborhood ? l.neighborhood.name : l.city.name;
  return {
    label: `${obj.label} ${l.property_type.name} em ${local}`,
    href: searchLink({ goal, types: [l.property_type.slug], city: l.city.slug, neighborhoods: l.neighborhood ? [l.neighborhood.slug] : undefined }),
    total: 0,
  };
}

const GOAL_TO_PURPOSE: Record<Goal, "SALE" | "RENT" | "SEASONAL"> = { comprar: "SALE", alugar: "RENT", temporada: "SEASONAL" };
const SORTING_TO_ORDERING: Record<string, string> = { recentes: "recent", menor_preco: "price_asc", maior_preco: "price_desc" };

export function filtersToApi(f: SearchFilters, advertiserSlug?: string) {
  const q = new URLSearchParams();
  q.set("purpose", GOAL_TO_PURPOSE[f.goal]);
  if (f.types?.length) q.set("property_type", f.types.join(","));
  if (f.city) q.set("city", f.city);
  if (f.neighborhoods?.length) q.set("neighborhood", f.neighborhoods.join(","));
  if (f.condo) q.set("condominium", f.condo === "dentro" ? "inside" : "outside");
  if (f.bedrooms?.length) q.set("bedrooms", f.bedrooms.join(","));
  if (f.parking_spaces?.length) q.set("parking", f.parking_spaces.join(","));
  if (f.min_value) q.set("price_min", String(f.min_value));
  if (f.max_value) q.set("price_max", String(f.max_value));
  if (f.area_min) q.set("area_min", String(f.area_min));
  if (f.area_max) q.set("area_max", String(f.area_max));
  if (f.code) q.set("code", f.code);
  const advertiser = advertiserSlug ?? f.advertiser;
  if (advertiser) q.set("advertiser", advertiser);
  q.set("ordering", SORTING_TO_ORDERING[f.sorting] ?? "recent");
  q.set("page", String(f.page));
  q.set("page_size", String(f.per_page));
  return q.toString();
}

// ---------------------------------------------------------------------------
// Conteúdo (blog, dicas), planos, tabela de publicidade e formulários públicos
// ---------------------------------------------------------------------------

export interface ApiPaginated<T> {
  count: number;
  total_pages: number;
  page: number;
  page_size: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
export interface ApiPostCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author_name: string;
  cover_image_url: string | null;
  published_at: string | null;
}
export interface ApiPostDetail extends ApiPostCard {
  body: string;
  portal: string | null;
}
export interface ApiTip {
  id: string;
  title: string;
  body: string;
  sort_order: number;
}
export interface ApiPlan {
  id: string;
  slug: string;
  name: string;
  monthly_price: string | number | null;
  property_limit: number;
  photo_limit: number;
  featured_limit: number;
  has_realtor_page: boolean;
  receives_property_requests: boolean;
  has_hotsite: boolean;
  is_recommended: boolean;
  is_owner_only: boolean;
  sort_order: number;
}
export interface ApiAdPlacement {
  code: string;
  name: string;
  page: "HOME" | "SEARCH" | "PROPERTY";
  kind: "POPUP" | "HORIZONTAL" | "SIDEBAR";
  width: number;
  height: number;
  monthly_price: string | number | null;
  notes: string;
}

const DEFAULT_HERO = "/portais/hero-padrao.jpg";
const PLACEMENT_PAGE_LABEL: Record<ApiAdPlacement["page"], string> = { HOME: "Home", SEARCH: "Lista de imóveis", PROPERTY: "Detalhe do imóvel" };
const PLACEMENT_KIND_LABEL: Record<ApiAdPlacement["kind"], string> = { POPUP: "Pop-up", HORIZONTAL: "Banner horizontal", SIDEBAR: "Banner lateral" };
const RESOURCE_TO_FUNDING: Record<NonNullable<PropertyRequestPayload["resource"]>, string> = { financiamento: "FINANCING", a_vista: "CASH", fgts: "FGTS", permuta: "EXCHANGE" };

export function mapPaginated<T, U>(r: ApiPaginated<T>, map: (item: T) => U): Paginated<U> {
  return { results: r.results.map(map), total: r.count, page: r.page, per_page: r.page_size, total_pages: r.total_pages };
}

export function mapPost(p: ApiPostCard | ApiPostDetail): Post {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.excerpt,
    content_html: "body" in p ? p.body : "",
    author: p.author_name,
    image_url: p.cover_image_url ?? DEFAULT_HERO,
    published_at: p.published_at ?? "",
  };
}

export function mapTip(t: ApiTip): Tip {
  return { id: t.id, title: t.title, description_html: t.body, active: true };
}

/** Bloco `plan` da área do anunciante (`/advertiser/me/`): sem os campos de vitrine. */
export type ApiPlanSummary = Omit<ApiPlan, "is_recommended" | "is_owner_only" | "sort_order"> & Partial<Pick<ApiPlan, "is_recommended" | "is_owner_only" | "sort_order">>;

export function mapPlan(p: ApiPlanSummary): Plan {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    monthly_price: number(p.monthly_price),
    properties: p.property_limit,
    photos: p.photo_limit,
    featured: p.featured_limit,
    agency_page: p.has_realtor_page,
    property_request: p.receives_property_requests,
    hotsite: p.has_hotsite,
    recommended: p.is_recommended ?? false,
    owner_only: p.is_owner_only ?? false,
  };
}

export function mapAdvertisingPriceTable(a: ApiAdPlacement): AdvertisingPriceTable {
  return {
    code: a.code,
    page: PLACEMENT_PAGE_LABEL[a.page] ?? a.page,
    type: PLACEMENT_KIND_LABEL[a.kind] ?? a.kind,
    size: `${a.width}x${a.height}`,
    note: a.notes ?? "",
    monthly_price: Number(a.monthly_price) || 0,
  };
}

/** Corpo de `POST .../contact-messages/`. */
export function contactToApi(p: ContactPayload) {
  return { name: p.name, email: p.email, phone: p.phone, subject: p.subject, message: p.message, recaptcha_token: p.recaptcha_token };
}

/** Corpo de `POST .../property-requests/`. */
export function propertyRequestToApi(p: PropertyRequestPayload) {
  return {
    name: p.name,
    email: p.email,
    phone: p.phone,
    purpose: GOAL_TO_PURPOSE[p.goal],
    property_type: p.type_id || null,
    city: p.city_id || null,
    neighborhood: p.neighborhood_id || null,
    min_price: p.min_value,
    max_price: p.max_value,
    is_in_condominium: p.in_condo,
    funding: p.resource ? RESOURCE_TO_FUNDING[p.resource] : "",
    message: p.message,
    is_partner_broadcast: p.partner,
  };
}

/** Corpo de `POST .../advertiser-leads/`. */
export function leadSiteParaApi(p: LeadSitePayload) {
  return { name: p.name, email: p.email, phone: p.phone, company: p.agency, message: p.message ?? "", recaptcha_token: p.recaptcha_token };
}

/** Nomes de campo da API → nomes dos formulários (pt-BR), para exibir erros 400 no campo certo. */
export const CONTACT_FIELDS: Record<string, string> = { name: "name", email: "email", phone: "phone", subject: "subject", message: "message" };
export const PROPERTY_REQUEST_FIELDS: Record<string, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  purpose: "goal",
  property_type: "type_id",
  city: "city_id",
  neighborhood: "neighborhood_id",
  min_price: "min_value",
  max_price: "max_value",
  is_in_condominium: "condo",
  funding: "resource",
  message: "message",
  is_partner_broadcast: "partner",
};
export const SITE_LEAD_FIELDS: Record<string, string> = { name: "name", email: "email", phone: "phone", company: "agency", message: "message" };

export function translateErrors(errors: Record<string, string[]> | null | undefined, fields: Record<string, string>) {
  if (!errors) return undefined;
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(errors)) out[fields[k] ?? k] = v;
  return out;
}

// ---------------------------------------------------------------------------
// Área do anunciante (`/advertiser/...`, autenticada)
// ---------------------------------------------------------------------------

/** Contrato de `GET /advertiser/me/`. */
export interface ApiMe {
  advertiser_id: string;
  user_id: string;
  name: string;
  email: string;
  type: "OWNER" | "BROKER" | "AGENCY";
  portal_slug: string;
  plan: ApiPlanSummary | null;
  has_automatic_import: boolean;
  has_hotsite: boolean;
  is_published: boolean;
  document: string;
  phone: string;
  phone_secondary: string;
  whatsapp: string;
  contact_name: string;
  website: string;
  address: string;
  creci: string;
  created_at: string;
}
export interface ApiPlanUsage {
  plan: ApiPlanSummary;
  properties_used: number;
  featured_used: number;
  photo_limit: number;
}
export interface ApiPanelPhoto {
  id: string;
  url: string | null;
  thumbnail_url: string | null;
  sort_order: number;
  is_cover: boolean;
  is_hosted: boolean;
}
export interface ApiPanelFee {
  id: string;
  description: string;
  amount: string | number;
  period: "MONTHLY" | "YEARLY" | "ONE_TIME";
  notes: string;
}
/** Objeto completo de `/advertiser/properties/` (listagem, detalhe e escrita). */
export interface ApiPanelProperty {
  id: string;
  reference_code: string;
  slug: string;
  title: string;
  status: "DRAFT" | "PUBLISHED";
  is_active: boolean;
  ad_type: ApiAdType;
  property_type: { id: string; name: string; slug: string };
  city: { id: string; name: string; slug: string; state_code: string };
  neighborhood: { id: string; name: string; slug: string } | null;
  custom_neighborhood_name: string;
  is_in_condominium: boolean;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: string | number | null;
  total_area: string | number | null;
  description: string;
  features: string[];
  feature_names: string[];
  condominium_feature_names: string[];
  fees: ApiPanelFee[];
  sale_price: string | number | null;
  rent_price: string | number | null;
  seasonal_rent_price: string | number | null;
  photos: ApiPanelPhoto[];
  cover_photo_url: string | null;
  views_count: number;
  created_at: string;
  updated_at: string;
}
export interface ApiInquiry {
  id: string;
  property: string | null;
  property_reference_code: string | null;
  property_title: string | null;
  property_slug: string | null;
  portal_slug: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  contact_preferences: Array<"WHATSAPP" | "PHONE" | "EMAIL">;
  is_mobile: boolean;
  created_at: string;
}
export interface ApiPropertyRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  purpose: "SALE" | "RENT" | "SEASONAL";
  property_type_name: string | null;
  city_name: string | null;
  neighborhood_name: string | null;
  min_price: string | number | null;
  max_price: string | number | null;
  is_in_condominium: boolean | null;
  funding: "FINANCING" | "CASH" | "FGTS" | "EXCHANGE" | "" | null;
  message: string;
  created_at: string;
}
export interface ApiMonthlyStat {
  year_month: string;
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  inquiries: number;
  property_requests: number;
}
export interface ApiPeriodStat {
  start: string;
  end: string;
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  inquiries: number;
  property_requests: number;
  total_leads: number;
  by_property: Array<{ property: string | null; reference_code: string; title: string; slug: string | null; views: number; phone_clicks: number; whatsapp_clicks: number; inquiries: number }>;
}
export interface ApiImportReport {
  xml_url: string;
  last_imported_at: string | null;
  total: number;
  valid: number;
  invalid: Array<{ reference_code: string; reason: string }>;
  errors: Array<{ date: string; message: string }>;
}

const FUNDING_TO_RESOURCE: Record<string, PropertyRequest["resource"]> = { FINANCING: "financiamento", CASH: "a_vista", FGTS: "fgts", EXCHANGE: "permuta" };
const PREFERENCE_FROM_API: Record<string, ContactPreference> = { WHATSAPP: "whatsapp", PHONE: "telefone", EMAIL: "email" };
const STATUS_TO_API: Record<NonNullable<MyPropertiesFilters["status"]>, string> = { ativo: "active", inativo: "inactive", rascunho: "draft" };

export function mapAdvertiser(me: ApiMe): Advertiser {
  return {
    id: me.advertiser_id,
    slug: "",
    type: TYPE_FROM_API[me.type] ?? "imobiliaria",
    name: me.name,
    document: me.document,
    email: me.email,
    phone: me.phone,
    phone2: me.phone_secondary || null,
    whatsapp: me.whatsapp || null,
    logo_url: null,
    creci: me.creci || null,
    contact: me.contact_name || null,
    site: me.website || null,
    address: me.address || null,
    plan_id: me.plan?.id ?? "",
    portal_id: "",
    active: true,
    hotsite: me.has_hotsite,
    agency_page: me.plan?.has_realtor_page ?? false,
    receives_requests: me.plan?.receives_property_requests ?? false,
    url_xml: me.has_automatic_import ? "xml" : null,
    registered_at: me.created_at,
  };
}

export function mapPlanUsage(u: ApiPlanUsage): PlanUsage {
  return { plan: mapPlan(u.plan), properties_used: u.properties_used, featured_used: u.featured_used };
}

/** Imóvel da área do anunciante. `infraestrutura`/`infra_condominio` ficam com os nomes (como no site público). */
export function mapPanelProperty(p: ApiPanelProperty, advertiserId = ""): Property {
  const photos = [...p.photos]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(mapPhoto);
  return {
    id: p.id,
    code: p.reference_code,
    slug: p.slug,
    title: p.title,
    advertiser_id: advertiserId,
    portal_id: "",
    active: p.is_active,
    ad_type: adTypeFromApi(p.ad_type),
    status: p.status === "DRAFT" ? "rascunho" : "publicado",
    type_id: p.property_type.id,
    type_name: p.property_type.name,
    city_id: p.city.id,
    city_name: p.city.name,
    neighborhood_id: p.neighborhood?.id ?? "",
    neighborhood_name: p.neighborhood?.name ?? p.custom_neighborhood_name ?? "",
    uf: p.city.state_code,
    bedrooms: p.bedrooms,
    suites: p.suites,
    bathrooms: p.bathrooms,
    parking_spaces: p.parking_spaces,
    built_area: number(p.built_area),
    area_total: number(p.total_area),
    description: p.description,
    amenities: p.feature_names ?? [],
    condo_amenities: p.condominium_feature_names ?? [],
    in_condo: p.is_in_condominium,
    // `observacao` começa pela periodicidade ("anual"/"mensal") para `propertyToForm` recuperar o período.
    fees: p.fees.map((f) => ({ description: f.description, value: number(f.amount) ?? 0, note: [PERIOD_LABEL[f.period], f.notes].filter(Boolean).join(" · ") || null })),
    sale_price: number(p.sale_price),
    rent_price: number(p.rent_price),
    seasonal_price: number(p.seasonal_rent_price),
    photos,
    main_photo_url: p.cover_photo_url ?? photos.find((f) => f.main)?.mini_url ?? photos[0]?.mini_url ?? null,
    views: p.views_count ?? 0,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

export function mapMessage(m: ApiInquiry): Message {
  return {
    id: m.id,
    advertiser_id: "",
    property_id: m.property,
    property_code: m.property_reference_code || null,
    property_title: m.property_title || null,
    portal_id: "",
    name: m.name,
    email: m.email,
    phone: m.phone,
    message: m.message,
    preferences: (m.contact_preferences ?? []).map((p) => PREFERENCE_FROM_API[p]).filter((p): p is ContactPreference => Boolean(p)),
    origin: m.is_mobile ? "mobile" : "imovel",
    created_at: m.created_at,
  };
}

/** A API devolve só os nomes de tipo/cidade/bairro; os ids ficam vazios e os nomes vão nos campos `*_nome`. */
export function mapPropertyRequest(e: ApiPropertyRequest): PropertyRequest {
  return {
    id: e.id,
    portal_id: "",
    name: e.name,
    email: e.email,
    phone: e.phone,
    goal: PURPOSE_TO_GOAL[e.purpose] ?? "comprar",
    type_id: null,
    city_id: null,
    neighborhood_id: null,
    type_name: e.property_type_name || null,
    city_name: e.city_name || null,
    neighborhood_name: e.neighborhood_name || null,
    min_value: number(e.min_price),
    max_value: number(e.max_price),
    in_condo: e.is_in_condominium ?? null,
    resource: e.funding ? (FUNDING_TO_RESOURCE[e.funding] ?? null) : null,
    message: e.message,
    partner: true,
    created_at: e.created_at,
  };
}

export function mapMonthlyStatistic(m: ApiMonthlyStat): MonthlyStatistic {
  return {
    year_month: m.year_month,
    properties: m.properties,
    views: m.views,
    phone_clicks: m.phone_clicks,
    whatsapp_clicks: m.whatsapp_clicks,
    messages: m.inquiries,
    property_requests: m.property_requests,
  };
}

export function mapPeriodStatistic(r: ApiPeriodStat, advertiserId = ""): PeriodStatistic {
  return {
    advertiser_id: advertiserId,
    start: r.start,
    end: r.end,
    properties: r.properties,
    views: r.views,
    phone_clicks: r.phone_clicks,
    whatsapp_clicks: r.whatsapp_clicks,
    messages: r.inquiries,
    property_requests: r.property_requests,
    total_leads: r.total_leads,
    // Cliques sem imóvel (contato do hotsite) vêm com `property: null`: ficam só nos totais.
    by_property: r.by_property
      .filter((p): p is typeof p & { property: string } => Boolean(p.property))
      .map((p) => ({ property_id: p.property, code: p.reference_code, title: p.title, views: p.views, phone_clicks: p.phone_clicks, whatsapp_clicks: p.whatsapp_clicks, messages: p.inquiries })),
  };
}

export function mapImportReport(r: ApiImportReport, advertiserId = ""): ImportReport {
  return {
    advertiser_id: advertiserId,
    url_xml: r.xml_url,
    last_import: r.last_imported_at,
    total_xml: r.total,
    valid: r.valid,
    invalid: r.invalid.map((i) => ({ code: i.reference_code, reason: i.reason })),
    errors: r.errors.map((e) => ({ data: e.date, message: e.message })),
  };
}

/** Query de `GET /advertiser/properties/`. */
export function myPropertiesFiltersToApi(f: MyPropertiesFilters) {
  const q = new URLSearchParams();
  if (f.search) q.set("search", f.search);
  if (f.goal) q.set("purpose", GOAL_TO_PURPOSE[f.goal]);
  if (f.type) q.set("property_type", f.type);
  if (f.city) q.set("city", f.city);
  if (f.neighborhood) q.set("neighborhood", f.neighborhood);
  if (f.status) q.set("status", STATUS_TO_API[f.status]);
  q.set("page", String(f.page));
  q.set("page_size", String(f.per_page));
  return q.toString();
}

/** Corpo de `PATCH /advertiser/me/`. */
export function profileToApi(p: ProfilePayload) {
  return {
    name: p.name,
    email: p.email,
    phone: p.phone,
    phone_secondary: p.phone2 ?? "",
    whatsapp: p.whatsapp ?? "",
    contact_name: p.contact ?? "",
    website: p.site ?? "",
    address: p.address ?? "",
    creci: p.creci ?? "",
  };
}

/** Período da taxa: lê a periodicidade gravada em `observacao` ("anual"/"mensal"); sem ela, IPTU é anual e o resto mensal. */
function feePeriod(t: PropertyFee): ApiPanelFee["period"] {
  const note = (t.note ?? "").toLowerCase();
  if (note.startsWith("anu")) return "YEARLY";
  if (note.startsWith("men")) return "MONTHLY";
  if (note.startsWith("ún") || note.startsWith("un")) return "ONE_TIME";
  return /iptu/i.test(t.description) ? "YEARLY" : "MONTHLY";
}

/** Observação sem o rótulo de periodicidade que `mapPanelProperty` acrescenta. */
function feeNotes(t: PropertyFee) {
  const note = (t.note ?? "").trim();
  if (!note) return "";
  const labels = Object.values(PERIOD_LABEL);
  if (labels.includes(note.toLowerCase())) return "";
  const [first, ...rest] = note.split(" · ");
  return labels.includes((first ?? "").toLowerCase()) ? rest.join(" · ") : note;
}

/**
 * Corpo de `POST/PATCH /advertiser/properties/`. `infraestrutura`/`infra_condominio`
 * podem trazer ids (formulário) ou nomes (imóvel já mapeado); ambos viram UUID pelo catálogo.
 */
export function propertyToApi(p: PropertyPayload, catalog: Amenity[]) {
  const byId = new Map(catalog.map((i) => [i.id, i.id]));
  const byName = new Map(catalog.map((i) => [i.name.trim().toLowerCase(), i.id]));
  const features = Array.from(new Set([...p.amenities, ...p.condo_amenities].map((x) => byId.get(x) ?? byName.get(x.trim().toLowerCase())).filter((x): x is string => Boolean(x))));
  return {
    reference_code: p.code,
    is_active: p.active,
    ad_type: adTypeToApi(p.ad_type),
    property_type: p.type_id,
    city: p.city_id,
    neighborhood: p.neighborhood_id || null,
    custom_neighborhood_name: "",
    is_in_condominium: p.in_condo,
    bedrooms: p.bedrooms,
    suites: p.suites,
    bathrooms: p.bathrooms,
    parking_spaces: p.parking_spaces,
    built_area: p.built_area,
    total_area: p.area_total,
    sale_price: p.sale_price,
    rent_price: p.rent_price,
    seasonal_rent_price: p.seasonal_price,
    fees: p.fees.map((t) => ({ description: t.description, amount: t.value, period: feePeriod(t), notes: feeNotes(t) })),
    description: p.description,
    features,
  };
}

/** Converte a data URL (`data:image/jpeg;base64,...`) enviada pelo painel em arquivo para o multipart. */
export function fileFromDataUrl(dataUrl: string, baseName: string): File {
  const m = /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]*)$/i.exec(dataUrl);
  if (!m) throw new Error("Imagem em formato inválido.");
  const type = m[1]!.toLowerCase();
  const ext = type === "image/jpeg" || type === "image/jpg" ? "jpg" : type.split("/")[1] ?? "img";
  const buf = Buffer.from(m[2]!, "base64");
  return new File([new Uint8Array(buf)], `${baseName}.${ext}`, { type });
}

export const PROFILE_FIELDS: Record<string, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  phone_secondary: "phone2",
  whatsapp: "whatsapp",
  contact_name: "contact",
  website: "site",
  address: "address",
  creci: "creci",
};
export const PROPERTY_FIELDS: Record<string, string> = {
  reference_code: "code",
  is_active: "active",
  ad_type: "ad_type",
  property_type: "type_id",
  city: "city_id",
  neighborhood: "neighborhood_id",
  custom_neighborhood_name: "neighborhood_id",
  is_in_condominium: "in_condo",
  bedrooms: "bedrooms",
  suites: "suites",
  bathrooms: "bathrooms",
  parking_spaces: "parking_spaces",
  built_area: "built_area",
  total_area: "area_total",
  sale_price: "sale_price",
  rent_price: "rent_price",
  seasonal_rent_price: "seasonal_price",
  fees: "iptu_value",
  description: "description",
  features: "amenities",
};
