/**
 * Contrato de dados entre o front e a API (`/api/v1/`).
 * Campos em snake_case, ids em string (UUID na API real), datas em ISO 8601.
 * O mock em `src/mocks/` implementa exatamente estes tipos.
 */

export type Goal = "comprar" | "alugar" | "temporada";
export type AdvertiserType = "proprietario" | "corretor" | "imobiliaria";
export type Sorting = "recentes" | "menor_preco" | "maior_preco";
export type ContactPreference = "whatsapp" | "telefone" | "email";

export interface MenuItem {
  label: string;
  href: string;
}

export interface Portal {
  id: string;
  slug: string;
  name: string;
  domain: string;
  domains: string[];
  /** `null`: portal regional, sem cidade principal (ver `src/lib/tenant/place.ts`). */
  main_city_id: string | null;
  /** Nome da cidade principal ou, sem ela, da região. Para o texto com preposição use `inPlace`/`ofPlace`. */
  main_city_name: string;
  main_city_uf: string;
  city_ids: string[];
  combined_portal_ids: string[];
  show_city: boolean;
  phone: string;
  whatsapp: string;
  address: string;
  email: string;
  default_title: string;
  default_description: string;
  default_keywords: string;
  about: string;
  facebook: string | null;
  instagram: string | null;
  ga4_id: string | null;
  recaptcha_site_key: string | null;
  logo_url: string;
  /** Dimensões intrínsecas do arquivo do logo (px), para o next/image manter a proporção. */
  logo_width: number;
  logo_height: number;
  /** Imagem 1200x630 (PNG/JPG) para Open Graph; SVG não é aceito pelas redes. */
  og_image_url: string;
  /** Ícones por portal; null usa os padrões do app. */
  icons: { favicon: string; icon_192: string; icon_512: string; apple: string } | null;
  agencies_slug: string;
  menu: MenuItem[];
  primary_color: string;
  secondary_color: string;
  total_properties: number;
}

export interface City {
  id: string;
  name: string;
  uf: string;
  slug: string;
}

export interface Neighborhood {
  id: string;
  city_id: string;
  name: string;
  slug: string;
  total_properties: number;
}

export interface PropertyType {
  id: string;
  name: string;
  slug: string;
}

export interface Amenity {
  id: string;
  name: string;
  scope: "imovel" | "condominio";
}

export interface PropertyPhoto {
  id: string;
  url: string;
  mini_url: string;
  order: number;
  main: boolean;
}

export interface PropertyFee {
  description: string;
  value: number;
  note: string | null;
}

/** Tipo do anúncio (API: NORMAL | FEATURED | SUPER_FEATURED). Destaque e superdestaque contam na cota do plano. */
export type AdType = "normal" | "destaque" | "superdestaque";

export interface Property {
  id: string;
  code: string;
  slug: string;
  title: string;
  advertiser_id: string;
  portal_id: string;
  active: boolean;
  ad_type: AdType;
  status: "rascunho" | "publicado";
  type_id: string;
  type_name: string;
  city_id: string;
  city_name: string;
  neighborhood_id: string;
  neighborhood_name: string;
  uf: string;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: number | null;
  area_total: number | null;
  description: string;
  amenities: string[];
  condo_amenities: string[];
  in_condo: boolean;
  fees: PropertyFee[];
  sale_price: number | null;
  rent_price: number | null;
  seasonal_price: number | null;
  photos: PropertyPhoto[];
  main_photo_url: string | null;
  views: number;
  created_at: string;
  updated_at: string;
}

/** Card de listagem: subconjunto do imóvel + dados do anunciante. */
export interface PropertySummary
  extends Pick<
    Property,
    | "id"
    | "code"
    | "slug"
    | "title"
    | "advertiser_id"
    | "ad_type"
    | "type_name"
    | "city_name"
    | "neighborhood_name"
    | "uf"
    | "bedrooms"
    | "suites"
    | "bathrooms"
    | "parking_spaces"
    | "built_area"
    | "area_total"
    | "sale_price"
    | "rent_price"
    | "seasonal_price"
    | "main_photo_url"
    | "amenities"
    | "updated_at"
  > {
  description_summary: string;
  advertiser_name: string;
  advertiser_logo_url: string | null;
  advertiser_slug: string | null;
  total_photos: number;
}

export interface Advertiser {
  id: string;
  slug: string;
  type: AdvertiserType;
  name: string;
  document: string;
  email: string;
  phone: string;
  phone2: string | null;
  whatsapp: string | null;
  logo_url: string | null;
  creci: string | null;
  contact: string | null;
  site: string | null;
  address: string | null;
  plan_id: string;
  portal_id: string;
  active: boolean;
  hotsite: boolean;
  agency_page: boolean;
  receives_requests: boolean;
  url_xml: string | null;
  registered_at: string;
}

export interface AdvertiserSummary
  extends Pick<
    Advertiser,
    "id" | "slug" | "type" | "name" | "logo_url" | "creci" | "phone" | "phone2" | "whatsapp" | "address" | "email" | "site" | "hotsite"
  > {
  total_properties: number;
  totals_by_goal: Record<Goal, number>;
}

export interface Plan {
  id: string;
  slug: string;
  name: string;
  /** null = sob consulta */
  monthly_price: number | null;
  properties: number;
  photos: number;
  featured: number;
  agency_page: boolean;
  property_request: boolean;
  hotsite: boolean;
  recommended: boolean;
  /** Só visível na escolha de perfil "proprietário". */
  owner_only: boolean;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content_html: string;
  author: string;
  image_url: string;
  published_at: string;
}

export interface Tip {
  id: string;
  title: string;
  description_html: string;
  active: boolean;
}

export interface Message {
  id: string;
  advertiser_id: string;
  property_id: string | null;
  property_code: string | null;
  property_title: string | null;
  portal_id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferences: ContactPreference[];
  origin: "imovel" | "hotsite" | "mobile";
  created_at: string;
}

export interface PropertyRequest {
  id: string;
  portal_id: string;
  name: string;
  email: string;
  phone: string;
  goal: Goal;
  type_id: string | null;
  city_id: string | null;
  neighborhood_id: string | null;
  /** Nomes já resolvidos (a API do painel devolve só nomes); quando ausentes, a tela resolve pelos ids. */
  type_name?: string | null;
  city_name?: string | null;
  neighborhood_name?: string | null;
  min_value: number | null;
  max_value: number | null;
  in_condo: boolean | null;
  resource: "financiamento" | "a_vista" | "fgts" | "permuta" | null;
  message: string;
  partner: boolean;
  created_at: string;
}

export interface Advertisement {
  id: string;
  portal_id: string;
  name: string;
  image_url: string;
  link: string;
  new_tab: boolean;
  category: "popup_home" | "banner_home" | "banner_lista" | "banner_detalhe";
  start: string;
  end: string;
  active: boolean;
}

export interface AdvertisingPriceTable {
  code: string;
  page: string;
  type: string;
  size: string;
  note: string;
  monthly_price: number;
}

export interface MonthlyStatistic {
  year_month: string; // "2026-09"
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  messages: number;
  property_requests: number;
}

export interface PeriodStatistic {
  advertiser_id: string;
  start: string;
  end: string;
  properties: number;
  views: number;
  phone_clicks: number;
  whatsapp_clicks: number;
  messages: number;
  property_requests: number;
  total_leads: number;
  by_property: Array<{
    property_id: string;
    code: string;
    title: string;
    views: number;
    phone_clicks: number;
    whatsapp_clicks: number;
    messages: number;
  }>;
}

export interface ImportReport {
  advertiser_id: string;
  url_xml: string;
  last_import: string | null;
  total_xml: number;
  valid: number;
  invalid: Array<{ code: string; reason: string }>;
  errors: Array<{ data: string; message: string }>;
}

export interface PopularSearch {
  label: string;
  href: string;
  total: number;
}

export type MostListedNeighborhood = { neighborhood: Neighborhood; city: City; href: string };

/** Parte da home que aparece de imediato (hero, banner e popup); as seções chegam em seguida. */
export interface HomeTop {
  total_properties: number;
  hero_image_url: string;
  banner_home: Advertisement | null;
  popup_home: Advertisement | null;
}

export interface HomeData extends HomeTop {
  featured: PropertySummary[];
  most_searched: PopularSearch[];
  most_listed_neighborhoods: MostListedNeighborhood[];
}

export interface PlanUsage {
  plan: Plan;
  properties_used: number;
  featured_used: number;
}

export interface UserSession {
  advertiser_id: string;
  name: string;
  email: string;
  type: AdvertiserType;
  plan_id: string;
  auto_import: boolean;
  /** Presente só no modo API: JWT para gravar em cookies httpOnly. */
  tokens?: { access: string; refresh: string };
}

// ---------------------------------------------------------------------------
// Busca
// ---------------------------------------------------------------------------

export interface SearchFilters {
  goal: Goal;
  types?: string[]; // slugs (vários tipos, na URL `tipo=a,b`)
  city?: string; // slug
  neighborhoods?: string[]; // slugs (vários bairros, na URL separados por vírgula)
  condo?: "dentro" | "fora";
  bedrooms?: number[]; // 1,2,3,4 (4 = 4+)
  parking_spaces?: number[]; // 1,2,3,4 (4 = 4+), como quartos
  min_value?: number;
  max_value?: number;
  area_min?: number; // m²; área total ou, na falta dela, a construída
  area_max?: number;
  code?: string;
  advertiser?: string; // slug
  sorting: Sorting;
  page: number;
  per_page: number;
}

export interface Paginated<T> {
  results: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface SearchResult extends Paginated<PropertySummary> {
  counters: Record<Goal, number>;
  max_value: number;
  title: string;
  seo_description: string;
}

// ---------------------------------------------------------------------------
// Payloads de escrita
// ---------------------------------------------------------------------------

export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  recaptcha_token?: string;
}

export interface InquiryPayload {
  property_id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  preferences: ContactPreference[];
  recaptcha_token?: string;
}

/** O site manda a encomenda só ao portal; o repasse aos parceiros é feito no admin. */
export type PropertyRequestPayload = Omit<PropertyRequest, "id" | "portal_id" | "created_at" | "partner">;

export interface SignupPayload {
  type: AdvertiserType;
  plan_id: string;
  name: string;
  document: string;
  email: string;
  password: string;
  phone: string;
  phone2?: string;
  contact?: string;
  site?: string;
  address?: string;
  creci?: string;
  coupon?: string;
  accepted_terms: boolean;
  recaptcha_token?: string;
}

export type ProfilePayload = Pick<
  Advertiser,
  "name" | "email" | "phone" | "phone2" | "whatsapp" | "contact" | "site" | "address" | "creci"
>;

export interface PropertyPayload {
  code: string;
  active: boolean;
  ad_type: AdType;
  type_id: string;
  city_id: string;
  neighborhood_id: string;
  in_condo: boolean;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: number | null;
  area_total: number | null;
  sale_price: number | null;
  rent_price: number | null;
  seasonal_price: number | null;
  fees: PropertyFee[];
  description: string;
  amenities: string[];
  condo_amenities: string[];
}

export interface LeadSitePayload {
  name: string;
  email: string;
  phone: string;
  agency: string;
  message?: string;
  recaptcha_token?: string;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: T;
}
