import type { MyPropertiesFilters, PropertyDetail, PortalRepository } from "./repository";
import { DEFAULT_REVALIDATE, TAGS_HOSTS, tagsCache } from "./cache-tags";
import { visitorHeaders } from "./visitor-headers";
import type {
  Advertiser,
  Neighborhood,
  SearchFilters,
  SearchResult,
  Tip,
  PropertyRequest,
  MonthlyStatistic,
  PeriodStatistic,
  HomeData,
  HomeTop,
  Property,
  PropertyPayload,
  Message,
  Paginated,
  ProfilePayload,
  Plan,
  Portal,
  Post,
  Advertisement,
  ImportReport,
  ActionResult,
  UserSession,
  AdvertisingPriceTable,
  PlanUsage,
} from "./types";
import { searchDescription, searchTitle } from "@/lib/search/title";
import { getAccessToken, hashPassword } from "@/lib/auth/session";
import { inPlace } from "@/lib/tenant/place";
import {
  CONTACT_FIELDS,
  PROPERTY_REQUEST_FIELDS,
  PROPERTY_FIELDS,
  SITE_LEAD_FIELDS,
  PROFILE_FIELDS,
  fileFromDataUrl,
  contactToApi,
  propertyRequestToApi,
  myPropertiesFiltersToApi,
  mapPhoto,
  filtersToApi,
  propertyToApi,
  leadSiteParaApi,
  mapAdvertiser,
  mapAdvertiserSummary,
  mapNeighborhood,
  mapMostListedNeighborhood,
  mapCity,
  mapTip,
  mapPropertyRequest,
  mapMonthlyStatistic,
  mapPeriodStatistic,
  mapProperty,
  mapPanelProperty,
  mapPropertySummary,
  mapAmenity,
  mapRelatedLink,
  mapMessage,
  mapPaginated,
  mapPopularSearch,
  mapPlan,
  mapPortal,
  mapPost,
  mapAdvertisement,
  mapImportReport,
  mapAdvertisingPriceTable,
  mapType,
  mapPlanUsage,
  profileToApi,
  translateErrors,
  type ApiAd,
  type ApiAdPlacement,
  type ApiAdvertiser,
  type ApiBanner,
  type ApiCity,
  type ApiFeature,
  type ApiImportReport,
  type ApiInquiry,
  type ApiMe,
  type ApiMonthlyStat,
  type ApiNeighborhood,
  type ApiPaginated,
  type ApiPeriodStat,
  type ApiPlan,
  type ApiPlanUsage,
  type ApiPortal,
  type ApiPostCard,
  type ApiPostDetail,
  type ApiPropertyCard,
  type ApiPropertyDetail,
  type ApiPanelProperty,
  type ApiPhoto,
  type ApiPropertyRequest,
  type ApiPropertyType,
  type ApiRelatedLink,
  type ApiSearchResult,
  type ApiTip,
  type ApiTopNeighborhood,
  type ApiTopSearch,
} from "./mappers";

export type { ApiMe } from "./mappers";

/** Envelope padrão da API Django: `{success, status, message, data, error}`. */
export interface Envelope<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  error: Record<string, string[]> | { detail?: string } | null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string[]> | null = null,
  ) {
    super(message);
  }
}

interface Catalog {
  property_types: ApiPropertyType[];
  cities: ApiCity[];
  neighborhoods: ApiNeighborhood[];
  features: ApiFeature[];
}


/**
 * Repositório HTTP contra a API Django: site público (`/public/...`), sessão
 * (`/auth/...`) e área do anunciante (`/advertiser/...`, com o JWT dos cookies).
 */
export class HttpRepository implements PortalRepository {
  private portalsById = new Map<string, Portal>();
  private portalsBySlug = new Map<string, Portal>();
  private catalogBySlug = new Map<string, Promise<Catalog>>();

  constructor(private baseUrl: string) {}

  // ------------------------------------------------------------- transporte
  /**
   * `tags`: leitura pública guardada no cache do Next e invalidada pela API por tag.
   * Sem `tags`, a chamada nunca é cacheada (sessão, painel, busca e detalhe com contagem).
   */
  protected async request<T>(path: string, init: RequestInit & { token?: string; tags?: string[]; revalidate?: number } = {}): Promise<T> {
    const { token, tags, revalidate, ...rest } = init;
    const headers = new Headers(rest.headers);
    headers.set("Accept", "application/json");
    if (rest.body && !(rest.body instanceof FormData)) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    // Só nas chamadas sem cache: um cabeçalho por visitante quebraria o cache compartilhado do fetch.
    if (!tags) for (const [name, value] of Object.entries(await visitorHeaders())) headers.set(name, value);
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...rest,
      headers,
      next: tags ? { tags, revalidate: revalidate ?? DEFAULT_REVALIDATE } : undefined,
      cache: tags ? undefined : "no-store",
    });
    // DELETE responde 204 sem corpo.
    if (res.status === 204) return undefined as T;
    const json = (await res.json().catch(() => null)) as Envelope<T> | Record<string, unknown> | null;
    const withEnvelope = Boolean(json && typeof json === "object" && "success" in json);
    if (withEnvelope) {
      const env = json as Envelope<T>;
      if (!res.ok || !env.success) {
        const errors = env.error && !("detail" in env.error) ? (env.error as Record<string, string[]>) : null;
        throw new ApiError(res.status, env.message || res.statusText, errors);
      }
      return env.data;
    }
    // Fora do envelope (ex.: `auth/login`, `auth/refresh` do SimpleJWT): corpo cru.
    if (!res.ok) {
      const detail = (json as { detail?: string } | null)?.detail;
      const errors = json && typeof json === "object" && !detail ? (json as Record<string, string[]>) : null;
      throw new ApiError(res.status, detail || res.statusText, errors);
    }
    return json as T;
  }

  private remember(portal: Portal) {
    this.portalsById.set(portal.id, portal);
    this.portalsBySlug.set(portal.slug, portal);
    return portal;
  }

  private async portalSlug(portalId: string) {
    const known = this.portalsById.get(portalId);
    if (known) return known.slug;
    const all = await this.listPortals();
    const found = all.find((p) => p.id === portalId);
    if (!found) throw new ApiError(404, "Portal não encontrado.");
    return found.slug;
  }

  /**
   * Catálogo sem portal informado (painel): o do primeiro portal conhecido; se
   * uma cidade foi pedida e não está nele, procura nos demais portais.
   */
  private async defaultCatalog(city?: { id?: string; slug?: string }): Promise<Catalog | null> {
    const slugs = Array.from(this.portalsBySlug.keys());
    if (!slugs.length) slugs.push(...(await this.listPortals()).map((p) => p.slug));
    if (!slugs.length) return null;
    const hasCity = (cat: Catalog) => cat.cities.some((c) => (city?.id && c.id === city.id) || (city?.slug && c.slug === city.slug));
    const first = await this.catalog(slugs[0]!);
    if (!city?.id && !city?.slug) return first;
    if (hasCity(first)) return first;
    const all = Array.from(new Set([...slugs.slice(1), ...(await this.listPortals()).map((p) => p.slug)]));
    for (const slug of all) {
      const cat = await this.catalog(slug);
      if (hasCity(cat)) return cat;
    }
    return first;
  }

  private catalog(slug: string) {
    let p = this.catalogBySlug.get(slug);
    if (!p) {
      p = this.request<Catalog>(`/public/portals/${slug}/catalog/`, { tags: tagsCache("catalog", slug) });
      this.catalogBySlug.set(slug, p);
      p.catch(() => this.catalogBySlug.delete(slug));
    }
    return p;
  }

  // ----------------------------------------------------------------- portal
  async getPortalByHost(host: string) {
    try {
      const p = await this.request<ApiPortal>(`/public/portals/by-host/?host=${encodeURIComponent(host)}`, { tags: TAGS_HOSTS });
      return this.remember(mapPortal(p));
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  async getPortalBySlug(slug: string) {
    try {
      const p = await this.request<ApiPortal>(`/public/portals/${slug}/`, { tags: tagsCache("portal", slug) });
      return this.remember(mapPortal(p));
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  async listPortals() {
    const list = await this.request<Array<{ id: string; slug: string; name: string; domain: string }>>("/public/portals/", { tags: TAGS_HOSTS });
    const complete = await Promise.all(list.map((p) => this.portalsBySlug.get(p.slug) ?? this.getPortalBySlug(p.slug)));
    return complete.filter((p): p is Portal => Boolean(p));
  }

  // -------------------------------------------------------------- catálogos
  async listCities(portalId: string) {
    const slug = await this.portalSlug(portalId);
    return (await this.catalog(slug)).cities.map(mapCity);
  }

  async listNeighborhoods(opts: { cityId?: string; citySlug?: string; portalId?: string; advertiserId?: string; withProperties?: boolean }): Promise<Neighborhood[]> {
    const cat = opts.portalId ? await this.catalog(await this.portalSlug(opts.portalId)) : await this.defaultCatalog({ id: opts.cityId, slug: opts.citySlug });
    if (!cat) return [];
    const city = opts.cityId ? cat.cities.find((c) => c.id === opts.cityId) : opts.citySlug ? cat.cities.find((c) => c.slug === opts.citySlug) : undefined;
    return cat.neighborhoods
      .filter((b) => !city || b.city === city.id)
      .filter((b) => !opts.withProperties || (b.total ?? 0) > 0)
      .map(mapNeighborhood);
  }

  async listTypes() {
    const slug = this.portalsBySlug.keys().next().value ?? (await this.listPortals())[0]?.slug;
    if (!slug) return [];
    return (await this.catalog(slug)).property_types.map(mapType);
  }

  async listAmenities() {
    const slug = this.portalsBySlug.keys().next().value ?? (await this.listPortals())[0]?.slug;
    if (!slug) return [];
    return (await this.catalog(slug)).features.map(mapAmenity);
  }

  // ------------------------------------------------------------------- home
  async getHome(portalId: string): Promise<HomeData> {
    const [top, featured, most_searched, neighborhoods_most_listed] = await Promise.all([
      this.getHomeTop(portalId),
      this.listFeatured(portalId),
      this.getPopularSearches(portalId, 15),
      this.listMostListedNeighborhoods(portalId),
    ]);
    return { ...top, featured, most_searched, most_listed_neighborhoods: neighborhoods_most_listed };
  }

  async getHomeTop(portalId: string): Promise<HomeTop> {
    const slug = await this.portalSlug(portalId);
    const base = `/public/portals/${slug}`;
    const [portal, banners, ads] = await Promise.all([
      this.portalsById.get(portalId) ?? this.getPortalBySlug(slug),
      this.request<ApiBanner[]>(`${base}/banners/`, { tags: tagsCache("content", slug) }),
      this.request<ApiAd[]>(`${base}/ads/?page=HOME`, { tags: tagsCache("content", slug) }),
    ]);
    const withImage = banners.filter((b) => b.home_image_url);
    const banner = withImage.length ? withImage[Math.floor(Math.random() * withImage.length)] : null;
    const advertisements = ads.map((a) => mapAdvertisement(a, portalId));
    return {
      total_properties: portal?.total_properties ?? 0,
      hero_image_url: banner?.home_image_url ?? "/portais/hero-padrao.jpg",
      banner_home: advertisements.find((p) => p.category === "banner_home") ?? null,
      popup_home: advertisements.find((p) => p.category === "popup_home") ?? null,
    };
  }

  async listFeatured(portalId: string) {
    const slug = await this.portalSlug(portalId);
    const list = await this.request<ApiPropertyCard[]>(`/public/portals/${slug}/featured-properties/?limit=12`, { tags: tagsCache("home", slug) });
    return list.map(mapPropertySummary);
  }

  async listMostListedNeighborhoods(portalId: string) {
    const slug = await this.portalSlug(portalId);
    const [portal, list] = await Promise.all([
      this.portalsById.get(portalId) ?? this.getPortalBySlug(slug),
      this.request<ApiTopNeighborhood[]>(`/public/portals/${slug}/top-neighborhoods/?limit=15`, { tags: tagsCache("home", slug) }),
    ]);
    return list.map((b) => mapMostListedNeighborhood(b, portal?.main_city_id ?? ""));
  }

  async getAdvertisement(portalId: string, category: Advertisement["category"]) {
    const slug = await this.portalSlug(portalId);
    const page = category === "banner_lista" ? "SEARCH" : category === "banner_detalhe" ? "PROPERTY" : "HOME";
    const kind = category === "popup_home" ? "POPUP" : "HORIZONTAL";
    const list = await this.request<ApiAd[]>(`/public/portals/${slug}/ads/?page=${page}&kind=${kind}`, { tags: tagsCache("content", slug) });
    return list.length ? mapAdvertisement(list[0]!, portalId) : null;
  }

  async getPopularSearches(portalId: string, limit = 15) {
    const slug = await this.portalSlug(portalId);
    const list = await this.request<ApiTopSearch[]>(`/public/portals/${slug}/top-searches/?limit=${limit}`, { tags: tagsCache("home", slug), revalidate: 900 });
    return list.map(mapPopularSearch);
  }

  async recordAdvertisementClick(advertisementId: string) {
    const slug = this.portalsBySlug.keys().next().value ?? (await this.listPortals())[0]?.slug;
    if (!slug) return null;
    try {
      const r = await this.request<{ link_url: string }>(`/public/portals/${slug}/ads/${advertisementId}/click/`);
      return r.link_url || null;
    } catch {
      return null;
    }
  }

  // -------------------------------------------------- busca, detalhe, favoritos
  async searchProperties(portalId: string, f: SearchFilters): Promise<SearchResult> {
    const slug = await this.portalSlug(portalId);
    const portal = this.portalsById.get(portalId) ?? (await this.getPortalBySlug(slug));
    const r = await this.request<ApiSearchResult>(`/public/portals/${slug}/properties/?${filtersToApi(f)}`);
    const title = searchTitle(f, {
      types: (r.applied.property_types ?? (r.applied.property_type ? [r.applied.property_type] : [])).map((t) => t.name),
      city: r.applied.city?.name,
      neighborhoods: (r.applied.neighborhoods ?? (r.applied.neighborhood ? [r.applied.neighborhood] : [])).map((n) => n.name),
      defaultPlace: portal ? inPlace(portal) : "",
    });
    return {
      results: r.results.map(mapPropertySummary),
      total: r.count,
      page: r.page,
      per_page: r.page_size,
      total_pages: r.total_pages,
      counters: { comprar: r.counters.sale, alugar: r.counters.rent, temporada: r.counters.seasonal },
      max_value: Number(r.max_price) || 0,
      title,
      seo_description: searchDescription(title, r.count, portal?.name ?? ""),
    };
  }

  async getProperty(portalId: string, slugOrId: string): Promise<PropertyDetail | null> {
    const slug = await this.portalSlug(portalId);
    try {
      // Relacionados vêm à parte (`listRelated`), para a página aparecer antes.
      const r = await this.request<{ property: ApiPropertyDetail; related_links: ApiRelatedLink[] }>(
        `/public/portals/${slug}/properties/${encodeURIComponent(slugOrId)}/?related=0`,
      );
      return {
        property: mapProperty(r.property, portalId),
        advertiser: mapAdvertiserSummary(r.property.advertiser),
        links_relacionados: r.related_links.map(mapRelatedLink),
      };
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  async listRelated(portalId: string, slugOrId: string) {
    const slug = await this.portalSlug(portalId);
    try {
      const list = await this.request<ApiPropertyCard[]>(`/public/portals/${slug}/properties/${encodeURIComponent(slugOrId)}/related/`, {
        tags: tagsCache("listing", slug),
        revalidate: 900,
      });
      return list.map(mapPropertySummary);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return [];
      throw e;
    }
  }

  async listPropertyPhotos(portalId: string, slugOrId: string) {
    const slug = await this.portalSlug(portalId);
    try {
      const photos = await this.request<ApiPhoto[]>(
        `/public/portals/${slug}/properties/${encodeURIComponent(slugOrId)}/photos/`,
        { tags: tagsCache("listing", slug), revalidate: 900 },
      );
      return photos.map(mapPhoto);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return [];
      throw e;
    }
  }

  async listPropertiesByIds(portalId: string, ids: string[]) {
    if (!ids.length) return [];
    const slug = await this.portalSlug(portalId);
    const r = await this.request<ApiPropertyCard[]>(`/public/portals/${slug}/properties/by-ids/?ids=${encodeURIComponent(ids.join(","))}`);
    return r.map(mapPropertySummary);
  }

  async listAdvertisers(portalId: string) {
    const slug = await this.portalSlug(portalId);
    const r = await this.request<{ agencies: ApiAdvertiser[]; brokers: ApiAdvertiser[] }>(`/public/portals/${slug}/advertisers/`);
    return { imobiliarias: r.agencies.map(mapAdvertiserSummary), corretores: r.brokers.map(mapAdvertiserSummary) };
  }

  async getPublicAdvertiser(portalId: string, advertiserSlug: string) {
    const slug = await this.portalSlug(portalId);
    try {
      const r = await this.request<ApiAdvertiser>(`/public/portals/${slug}/advertisers/${advertiserSlug}/`, { tags: tagsCache("advertiser", slug) });
      return mapAdvertiserSummary(r);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  async recordClick(input: { propertyId?: string; advertiserId: string; type: "telefone" | "whatsapp" }) {
    const slug = this.portalsBySlug.keys().next().value ?? (await this.listPortals())[0]?.slug;
    if (!slug) return;
    await this.request(`/public/portals/${slug}/properties/contact-clicks/`, {
      method: "POST",
      body: JSON.stringify({ property: input.propertyId ?? null, advertiser: input.advertiserId || null, channel: input.type === "whatsapp" ? "WHATSAPP" : "PHONE" }),
    }).catch(() => undefined);
  }

  sendInquiry: PortalRepository["sendInquiry"] = async (portalId, p) => {
    const slug = await this.portalSlug(portalId);
    const preference = p.preferences.map((x) => (x === "whatsapp" ? "WHATSAPP" : x === "telefone" ? "PHONE" : "EMAIL"));
    try {
      await this.request(`/public/portals/${slug}/properties/inquiries/`, {
        method: "POST",
        body: JSON.stringify({ property: p.property_id, name: p.name, email: p.email, phone: p.phone, message: p.message, contact_preferences: preference, recaptcha_token: p.recaptcha_token }),
      });
      return { ok: true, message: "Sua mensagem foi enviada ao anunciante." };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.status === 403 ? "Não foi possível enviar sua mensagem." : e.message, errors: e.errors ?? undefined };
      throw e;
    }
  };

  // ---------------------------------------------------------------- sessão
  /** Chamada autenticada da área do anunciante com o access token dos cookies. */
  protected async requestAuth<T>(path: string, init: RequestInit & { revalidate?: number } = {}): Promise<T> {
    const token = await getAccessToken();
    if (!token) throw new ApiError(401, "Sessão expirada.");
    return this.request<T>(path, { ...init, token });
  }

  private sessionFrom(me: ApiMe, tokens?: { access: string; refresh: string }): UserSession {
    return {
      advertiser_id: me.advertiser_id,
      name: me.name,
      email: me.email,
      type: me.type === "OWNER" ? "proprietario" : me.type === "BROKER" ? "corretor" : "imobiliaria",
      plan_id: me.plan?.id ?? "",
      auto_import: Boolean(me.has_automatic_import),
      tokens,
    };
  }

  async login(email: string, password: string): Promise<ActionResult<UserSession>> {
    try {
      const tokens = await this.request<{ access: string; refresh: string }>("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password: hashPassword(password) }),
      });
      const me = await this.request<ApiMe>("/advertiser/me/", { token: tokens.access });
      return { ok: true, data: this.sessionFrom(me, tokens) };
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 401) return { ok: false, message: "E-mail ou senha inválidos." };
        if (e.status === 403 || e.status === 404) return { ok: false, message: "Esta conta não é de anunciante." };
        return { ok: false, message: e.message };
      }
      throw e;
    }
  }

  async getCurrentSession(accessToken: string | null): Promise<UserSession | null> {
    if (!accessToken) return null;
    try {
      const me = await this.request<ApiMe>("/advertiser/me/", { token: accessToken });
      return this.sessionFrom(me);
    } catch {
      return null;
    }
  }

  async endSession(refreshToken: string | null) {
    if (!refreshToken) return;
    await this.request("/auth/logout/", { method: "POST", body: JSON.stringify({ refresh: refreshToken }) }).catch(() => undefined);
  }

  async getSessionByAdvertiser(): Promise<UserSession | null> {
    return this.getCurrentSession(await getAccessToken());
  }

  async recoverPassword(email: string, siteUrl?: string): Promise<ActionResult> {
    await this.request("/users/forgot-password/", {
      method: "POST",
      body: JSON.stringify({ email: email.trim().toLowerCase(), site_url: siteUrl ?? "" }),
    }).catch(() => undefined);
    return { ok: true, message: `Se ${email} estiver cadastrado, enviamos um link para redefinir a senha. O link vale por 1 hora.` };
  }

  async resetPassword(email: string, hash: string, newPassword: string): Promise<ActionResult> {
    try {
      await this.request("/users/change-password-forgot-password/", {
        method: "POST",
        body: JSON.stringify({ email, forgot_password_hash: hash, new_password: hashPassword(newPassword) }),
      });
      return { ok: true, message: "Senha redefinida. Faça login com a nova senha." };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.errors?.detail?.join(" ") ?? e.message, errors: e.errors ?? undefined };
      throw e;
    }
  }

  async signUp(portalId: string, p: Parameters<PortalRepository["signUp"]>[1]): Promise<ActionResult<UserSession>> {
    const slug = await this.portalSlug(portalId);
    const type = p.type === "proprietario" ? "OWNER" : p.type === "corretor" ? "BROKER" : "AGENCY";
    try {
      const r = await this.request<{ advertiser_id: string; user_id: string; is_published: boolean; access: string; refresh: string }>(`/public/portals/${slug}/register/`, {
        method: "POST",
        body: JSON.stringify({
          type,
          plan: p.plan_id,
          name: p.name,
          document: p.document,
          email: p.email,
          password: hashPassword(p.password),
          phone: p.phone,
          phone_secondary: p.phone2 ?? "",
          contact_name: p.contact ?? "",
          website: p.site ?? "",
          address: p.address ?? "",
          creci: p.creci ?? "",
          coupon: p.coupon ?? "",
          accepted_terms: p.accepted_terms,
          recaptcha_token: p.recaptcha_token,
        }),
      });
      const me = await this.request<ApiMe>("/advertiser/me/", { token: r.access });
      return {
        ok: true,
        data: this.sessionFrom(me, { access: r.access, refresh: r.refresh }),
        message: r.is_published ? "Cadastro realizado com sucesso." : "Cadastro recebido. Seu plano será ativado após confirmação.",
      };
    } catch (e) {
      if (e instanceof ApiError) return { ok: false, message: e.message, errors: translateSignupErrors(e.errors) };
      throw e;
    }
  }

  // ------------------------------------------- planos e tabela de publicidade
  async listPlans(): Promise<Plan[]> {
    const list = await this.request<ApiPlan[]>("/public/plans/", { tags: tagsCache("plans") });
    return list.map(mapPlan);
  }

  async getAdvertisingPriceTable(): Promise<AdvertisingPriceTable[]> {
    const list = await this.request<ApiAdPlacement[]>("/public/ad-placements/", { tags: tagsCache("plans") });
    return list.map(mapAdvertisingPriceTable);
  }

  // --------------------------------------------------------- blog e dicas
  /** Slug do primeiro portal conhecido (conteúdo é global ou do portal; não há portalId no contrato). */
  private async defaultSlug() {
    return this.portalsBySlug.keys().next().value ?? (await this.listPortals())[0]?.slug;
  }

  async listPosts(page: number, perPage = 9): Promise<Paginated<Post>> {
    const empty: Paginated<Post> = { results: [], total: 0, page, per_page: perPage, total_pages: 0 };
    const slug = await this.defaultSlug();
    if (!slug) return empty;
    try {
      const r = await this.request<ApiPaginated<ApiPostCard>>(`/public/portals/${slug}/posts/?page=${page}&page_size=${perPage}`, { tags: tagsCache("content", slug) });
      return mapPaginated(r, mapPost);
    } catch (e) {
      // A paginação da API responde 404 para página fora do intervalo.
      if (e instanceof ApiError && e.status === 404) return empty;
      throw e;
    }
  }

  async getPost(slug: string): Promise<Post | null> {
    const portal = await this.defaultSlug();
    if (!portal) return null;
    try {
      const r = await this.request<ApiPostDetail>(`/public/portals/${portal}/posts/${encodeURIComponent(slug)}/`, { tags: tagsCache("content", portal) });
      return mapPost(r);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  async listTips(): Promise<Tip[]> {
    const slug = await this.defaultSlug();
    if (!slug) return [];
    const list = await this.request<ApiTip[]>(`/public/portals/${slug}/tips/`, { tags: tagsCache("content", slug) });
    return list.map(mapTip);
  }

  // ------------------------------------------------------ formulários públicos
  /** POST de formulário público: 403 (remetente bloqueado) vira mensagem genérica; 400 traduz os campos. */
  private async postForm(path: string, body: unknown, ok: string, blocked: string, fields: Record<string, string>): Promise<ActionResult> {
    try {
      await this.request(path, { method: "POST", body: JSON.stringify(body) });
      return { ok: true, message: ok };
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 403) return { ok: false, message: blocked };
        return { ok: false, message: e.message, errors: translateErrors(e.errors, fields) };
      }
      throw e;
    }
  }

  sendContact: PortalRepository["sendContact"] = async (portalId, p) => {
    const slug = await this.portalSlug(portalId);
    return this.postForm(`/public/portals/${slug}/contact-messages/`, contactToApi(p), "Mensagem enviada. Responderemos em breve.", "Não foi possível enviar sua mensagem.", CONTACT_FIELDS);
  };

  sendPropertyRequest: PortalRepository["sendPropertyRequest"] = async (portalId, p) => {
    const slug = await this.portalSlug(portalId);
    return this.postForm(
      `/public/portals/${slug}/property-requests/`,
      propertyRequestToApi(p),
      p.partner ? "Encomenda enviada às imobiliárias parceiras." : "Encomenda registrada. Entraremos em contato.",
      "Não foi possível enviar sua encomenda.",
      PROPERTY_REQUEST_FIELDS,
    );
  };

  sendLeadSite: PortalRepository["sendLeadSite"] = async (portalId, p) => {
    const slug = await this.portalSlug(portalId);
    return this.postForm(`/public/portals/${slug}/advertiser-leads/`, leadSiteParaApi(p), "Recebemos seu interesse. Nossa equipe vai entrar em contato.", "Não foi possível enviar seu contato.", SITE_LEAD_FIELDS);
  };

  // ------------------------------------------------------ painel: anunciante
  // O anunciante é sempre o da sessão (token); o `advertiserId` do contrato só
  // preenche os campos de referência dos objetos devolvidos.
  private static readonly PANEL = "/advertiser";

  /** Erro 400 da API → `ActionResult` com os campos traduzidos; demais erros propagam. */
  private failure(e: unknown, fields: Record<string, string> = {}): ActionResult<never> {
    if (!(e instanceof ApiError)) throw e;
    const errors = translateErrors(e.errors, fields);
    const detail = errors ? Object.values(errors).flat().join(" ") : "";
    return { ok: false, message: e.status === 404 ? "Imóvel não encontrado." : detail || e.message, errors };
  }

  async getAdvertiser(): Promise<Advertiser | null> {
    try {
      return mapAdvertiser(await this.requestAuth<ApiMe>(`${HttpRepository.PANEL}/me/`));
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 404)) return null;
      throw e;
    }
  }

  async updateProfile(_advertiserId: string, payload: ProfilePayload): Promise<ActionResult<Advertiser>> {
    try {
      const me = await this.requestAuth<ApiMe>(`${HttpRepository.PANEL}/me/`, { method: "PATCH", body: JSON.stringify(profileToApi(payload)) });
      return { ok: true, data: mapAdvertiser(me), message: "Cadastro atualizado." };
    } catch (e) {
      return this.failure(e, PROFILE_FIELDS);
    }
  }

  async changePassword(_advertiserId: string, current: string, newPassword: string): Promise<ActionResult> {
    try {
      await this.requestAuth(`${HttpRepository.PANEL}/me/change-password/`, {
        method: "POST",
        body: JSON.stringify({ old_password: hashPassword(current), new_password: hashPassword(newPassword) }),
      });
      return { ok: true, message: "Senha alterada com sucesso." };
    } catch (e) {
      return this.failure(e, { old_password: "current_password", new_password: "new_password" });
    }
  }

  async getPlanUsage(): Promise<PlanUsage> {
    return mapPlanUsage(await this.requestAuth<ApiPlanUsage>(`${HttpRepository.PANEL}/me/plan-usage/`));
  }

  // -------------------------------------------------------- painel: imóveis
  private propertyUrl(propertyId: string, suffix = "") {
    return `${HttpRepository.PANEL}/properties/${encodeURIComponent(propertyId)}/${suffix}`;
  }

  async listMyProperties(advertiserId: string, filters: MyPropertiesFilters): Promise<Paginated<Property>> {
    const empty: Paginated<Property> = { results: [], total: 0, page: filters.page, per_page: filters.per_page, total_pages: 0 };
    try {
      const r = await this.requestAuth<ApiPaginated<ApiPanelProperty>>(`${HttpRepository.PANEL}/properties/?${myPropertiesFiltersToApi(filters)}`);
      return mapPaginated(r, (p) => mapPanelProperty(p, advertiserId));
    } catch (e) {
      // Página fora do intervalo responde 404.
      if (e instanceof ApiError && e.status === 404) return empty;
      throw e;
    }
  }

  async getMyProperty(advertiserId: string, propertyId: string): Promise<Property | null> {
    try {
      return mapPanelProperty(await this.requestAuth<ApiPanelProperty>(this.propertyUrl(propertyId)), advertiserId);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }

  private async saveProperty(advertiserId: string, propertyId: string | null, payload: PropertyPayload): Promise<ActionResult<Property>> {
    const catalog = await this.listAmenities();
    const body = JSON.stringify(propertyToApi(payload, catalog));
    try {
      const r = propertyId
        ? await this.requestAuth<ApiPanelProperty>(this.propertyUrl(propertyId), { method: "PATCH", body })
        : await this.requestAuth<ApiPanelProperty>(`${HttpRepository.PANEL}/properties/`, { method: "POST", body });
      return { ok: true, data: mapPanelProperty(r, advertiserId), message: propertyId ? "Imóvel atualizado." : "Imóvel cadastrado." };
    } catch (e) {
      const r = this.failure(e, PROPERTY_FIELDS);
      return r.errors ? { ...r, message: "Verifique os campos destacados." } : r;
    }
  }

  createProperty(advertiserId: string, payload: PropertyPayload) {
    return this.saveProperty(advertiserId, null, payload);
  }

  updateProperty(advertiserId: string, propertyId: string, payload: PropertyPayload) {
    return this.saveProperty(advertiserId, propertyId, payload);
  }

  async deleteProperty(_advertiserId: string, propertyId: string): Promise<ActionResult> {
    try {
      await this.requestAuth(this.propertyUrl(propertyId), { method: "DELETE" });
      return { ok: true, message: "Imóvel excluído." };
    } catch (e) {
      return this.failure(e);
    }
  }

  // ---------------------------------------------------------- painel: fotos
  /** Executa a ação nas fotos e devolve o imóvel atualizado (os endpoints só retornam a lista de fotos). */
  private async photosAction(advertiserId: string, propertyId: string, suffix: string, init: RequestInit): Promise<ActionResult<Property>> {
    try {
      await this.requestAuth(this.propertyUrl(propertyId, suffix), init);
    } catch (e) {
      return this.failure(e);
    }
    const property = await this.getMyProperty(advertiserId, propertyId);
    return property ? { ok: true, data: property } : { ok: false, message: "Imóvel não encontrado." };
  }

  addPhotos(advertiserId: string, propertyId: string, urls: string[]) {
    const form = new FormData();
    urls.forEach((u, k) => form.append("images", fileFromDataUrl(u, `foto-${k + 1}`)));
    return this.photosAction(advertiserId, propertyId, "photos/", { method: "POST", body: form });
  }

  removePhoto(advertiserId: string, propertyId: string, photoId: string) {
    return this.photosAction(advertiserId, propertyId, `photos/${encodeURIComponent(photoId)}/`, { method: "DELETE" });
  }

  removeAllPhotos(advertiserId: string, propertyId: string) {
    return this.photosAction(advertiserId, propertyId, "photos/", { method: "DELETE" });
  }

  setMainPhoto(advertiserId: string, propertyId: string, photoId: string) {
    return this.photosAction(advertiserId, propertyId, `photos/${encodeURIComponent(photoId)}/cover/`, { method: "POST" });
  }

  reorderPhotos(advertiserId: string, propertyId: string, photoIds: string[]) {
    return this.photosAction(advertiserId, propertyId, "photos/reorder/", { method: "POST", body: JSON.stringify({ ids: photoIds }) });
  }

  // ------------------------------------- painel: ofertas, encomendas, relatórios
  async listMessages(_advertiserId: string, opts: { start?: string; end?: string; page: number; per_page: number }): Promise<Paginated<Message>> {
    const q = new URLSearchParams();
    if (opts.start) q.set("created_at__gte", opts.start);
    // Data pura no `__lte` é interpretada como 00:00: inclui o dia final inteiro.
    if (opts.end) q.set("created_at__lte", /^\d{4}-\d{2}-\d{2}$/.test(opts.end) ? `${opts.end}T23:59:59` : opts.end);
    q.set("page", String(opts.page));
    q.set("page_size", String(opts.per_page));
    try {
      return mapPaginated(await this.requestAuth<ApiPaginated<ApiInquiry>>(`${HttpRepository.PANEL}/inquiries/?${q}`), mapMessage);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return { results: [], total: 0, page: opts.page, per_page: opts.per_page, total_pages: 0 };
      throw e;
    }
  }

  async listReceivedPropertyRequests(): Promise<PropertyRequest[]> {
    const r = await this.requestAuth<ApiPaginated<ApiPropertyRequest>>(`${HttpRepository.PANEL}/property-requests/?page_size=100`);
    return r.results.map(mapPropertyRequest);
  }

  async getMonthlyStatistics(_advertiserId: string, months = 3): Promise<MonthlyStatistic[]> {
    const list = await this.requestAuth<ApiMonthlyStat[]>(`${HttpRepository.PANEL}/stats/monthly/?months=${Math.min(24, Math.max(1, months))}`);
    return list.map(mapMonthlyStatistic);
  }

  async getPeriodStatistics(advertiserId: string, start: string, end: string): Promise<PeriodStatistic> {
    const q = new URLSearchParams({ start, end });
    return mapPeriodStatistic(await this.requestAuth<ApiPeriodStat>(`${HttpRepository.PANEL}/stats/period/?${q}`), advertiserId);
  }

  async getImportReport(advertiserId: string): Promise<ImportReport | null> {
    try {
      return mapImportReport(await this.requestAuth<ApiImportReport>(`${HttpRepository.PANEL}/import-report/`), advertiserId);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  }
}

const SIGNUP_FIELDS: Record<string, string> = {
  type: "type",
  plan: "plan_id",
  name: "name",
  document: "document",
  email: "email",
  password: "password",
  phone: "phone",
  phone_secondary: "phone2",
  contact_name: "contact",
  website: "site",
  address: "address",
  creci: "creci",
  coupon: "coupon",
  accepted_terms: "accepted_terms",
};

function translateSignupErrors(errors: Record<string, string[]> | null) {
  if (!errors) return undefined;
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(errors)) out[SIGNUP_FIELDS[k] ?? k] = v;
  return out;
}
