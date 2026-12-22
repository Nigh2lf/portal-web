import type { MyPropertiesFilters, PropertyDetail, PortalRepository } from "@/lib/api/repository";
import { neighborhoodNames, typeNames } from "@/lib/search/title";
import { AD_TYPE_RANK } from "@/lib/ad-type";
import type {
  Advertiser,
  AdvertiserSummary,
  Neighborhood,
  SearchFilters,
  SearchResult,
  SignupPayload,
  InquiryPayload,
  ContactPayload,
  PropertyRequest,
  PropertyRequestPayload,
  MonthlyStatistic,
  PeriodStatistic,
  MostListedNeighborhood,
  HomeData,
  HomeTop,
  Property,
  PropertyPayload,
  PropertySummary,
  LeadSitePayload,
  Message,
  Goal,
  Paginated,
  ProfilePayload,
  PopularSearch,
  Portal,
  Advertisement,
  ImportReport,
  ActionResult,
  UserSession,
  PlanUsage,
} from "@/lib/api/types";
import { GOALS, searchLink } from "@/lib/search/filters";
import { slugify, truncate } from "@/lib/utils/format";
import { ADVERTISERS } from "./data/advertisers";
import { TIPS, POSTS, ADVERTISEMENTS } from "./data/content";
import { NEIGHBORHOODS, CITIES } from "./data/locations";
import { PLANS, ADVERTISING_PRICE_TABLE } from "./data/plans";
import { PORTALS } from "./data/portals";
import { AMENITIES, TYPES } from "./data/types";
import { createRandom, dateAgo, photoUrl } from "./random";
import { getStore, nextId } from "./store";
import { inPlace } from "@/lib/tenant/place";

const delay = (ms = 0) => (ms ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

function priceByGoal(i: Property, goal: Goal) {
  return goal === "comprar" ? i.sale_price : goal === "alugar" ? i.rent_price : i.seasonal_price;
}

function paginate<T>(list: T[], page: number, perPage: number): Paginated<T> {
  const total = list.length;
  const total_pages = Math.max(1, Math.ceil(total / perPage));
  const p = Math.min(Math.max(1, page), total_pages);
  return { results: list.slice((p - 1) * perPage, p * perPage), total, page: p, per_page: perPage, total_pages };
}

function visiblePortals(portal: Portal) {
  return new Set([portal.id, ...portal.combined_portal_ids]);
}

export class MockRepository implements PortalRepository {
  // ------------------------------------------------------------------ helpers
  private portal(id: string) {
    const p = PORTALS.find((x) => x.id === id);
    if (!p) throw new Error(`Portal ${id} não encontrado`);
    return p;
  }

  private advertiser(id: string) {
    return getStore().advertisers.find((a) => a.id === id) ?? null;
  }

  private portalPublished(portal: Portal) {
    const visible = visiblePortals(portal);
    const cities = new Set(portal.city_ids);
    const activeAdvertisers = new Set(getStore().advertisers.filter((a) => a.active && visible.has(a.portal_id)).map((a) => a.id));
    return getStore().properties.filter(
      (i) => i.active && i.status === "publicado" && activeAdvertisers.has(i.advertiser_id) && cities.has(i.city_id),
    );
  }

  private summary(i: Property): PropertySummary {
    const a = this.advertiser(i.advertiser_id);
    return {
      id: i.id,
      code: i.code,
      slug: i.slug,
      title: i.title,
      advertiser_id: i.advertiser_id,
      ad_type: i.ad_type,
      type_name: i.type_name,
      city_name: i.city_name,
      neighborhood_name: i.neighborhood_name,
      uf: i.uf,
      bedrooms: i.bedrooms,
      suites: i.suites,
      bathrooms: i.bathrooms,
      parking_spaces: i.parking_spaces,
      built_area: i.built_area,
      area_total: i.area_total,
      sale_price: i.sale_price,
      rent_price: i.rent_price,
      seasonal_price: i.seasonal_price,
      main_photo_url: i.photos.find((f) => f.main)?.mini_url ?? i.photos[0]?.mini_url ?? null,
      amenities: i.amenities,
      updated_at: i.updated_at,
      description_summary: truncate(i.description, 220),
      advertiser_name: a?.name ?? "Anunciante",
      advertiser_logo_url: a?.logo_url ?? null,
      advertiser_slug: a?.hotsite ? a.slug : null,
      total_photos: i.photos.length,
    };
  }

  private advertiserSummary(a: Advertiser, portal: Portal): AdvertiserSummary {
    const properties = this.portalPublished(portal).filter((i) => i.advertiser_id === a.id);
    return {
      id: a.id,
      slug: a.slug,
      type: a.type,
      name: a.name,
      logo_url: a.logo_url,
      creci: a.creci,
      phone: a.phone,
      phone2: a.phone2,
      whatsapp: a.whatsapp,
      address: a.address,
      email: a.email,
      site: a.site,
      hotsite: a.hotsite,
      total_properties: properties.length,
      totals_by_goal: {
        comprar: properties.filter((i) => i.sale_price).length,
        alugar: properties.filter((i) => i.rent_price).length,
        temporada: properties.filter((i) => i.seasonal_price).length,
      },
    };
  }

  private applyFilters(list: Property[], f: SearchFilters, ignoreGoal = false) {
    const typeIds = f.types?.length ? new Set(TYPES.filter((t) => f.types!.includes(t.slug)).map((t) => t.id)) : undefined;
    const city = f.city ? CITIES.find((c) => c.slug === f.city) : undefined;
    const neighborhoodIds = f.neighborhoods?.length ? new Set(NEIGHBORHOODS.filter((b) => f.neighborhoods!.includes(b.slug) && (!city || b.city_id === city.id)).map((b) => b.id)) : undefined;
    const advertiser = f.advertiser ? ADVERTISERS.find((a) => a.slug === f.advertiser) : undefined;
    return list.filter((i) => {
      if (!ignoreGoal && !priceByGoal(i, f.goal)) return false;
      if (typeIds && !typeIds.has(i.type_id)) return false;
      if (city && i.city_id !== city.id) return false;
      if (neighborhoodIds && !neighborhoodIds.has(i.neighborhood_id)) return false;
      if (advertiser && i.advertiser_id !== advertiser.id) return false;
      if (f.condo === "dentro" && !i.in_condo) return false;
      if (f.condo === "fora" && i.in_condo) return false;
      if (f.bedrooms?.length && !f.bedrooms.some((q) => (q >= 4 ? i.bedrooms >= 4 : i.bedrooms === q))) return false;
      if (f.parking_spaces?.length && !f.parking_spaces.some((v) => (v >= 4 ? i.parking_spaces >= 4 : i.parking_spaces === v))) return false;
      if (f.area_min || f.area_max) {
        // Área total; sem ela, a construída (como a API).
        const area = i.area_total ?? i.built_area;
        if (area == null) return false;
        if (f.area_min && area < f.area_min) return false;
        if (f.area_max && area > f.area_max) return false;
      }
      if (f.code && !i.code.toLowerCase().includes(f.code.toLowerCase())) return false;
      if (!ignoreGoal) {
        const price = priceByGoal(i, f.goal) ?? 0;
        if (f.min_value && price < f.min_value) return false;
        if (f.max_value && price > f.max_value) return false;
      }
      return true;
    });
  }

  private searchTitle(f: SearchFilters, portal: Portal) {
    const obj = GOALS.find((o) => o.value === f.goal)!;
    const types = TYPES.filter((t) => f.types?.includes(t.slug)).map((t) => t.name);
    const city = f.city ? CITIES.find((c) => c.slug === f.city) : undefined;
    const neighborhoods = NEIGHBORHOODS.filter((b) => f.neighborhoods?.includes(b.slug)).map((b) => b.name);
    const parts = [obj.label, typeNames(types)];
    if (neighborhoods.length) parts.push(`em ${neighborhoodNames(neighborhoods)}`);
    parts.push(city ? `em ${city.name}` : inPlace(portal));
    return parts.join(" ");
  }

  // ------------------------------------------------------------------- portal
  async getPortalByHost(host: string) {
    const h = host.toLowerCase().split(":")[0]!;
    return PORTALS.find((p) => p.domains.includes(h)) ?? null;
  }
  async getPortalBySlug(slug: string) {
    return PORTALS.find((p) => p.slug === slug) ?? null;
  }
  async listPortals() {
    return PORTALS;
  }

  // ---------------------------------------------------------------- catálogos
  async listCities(portalId: string) {
    const portal = this.portal(portalId);
    return CITIES.filter((c) => portal.city_ids.includes(c.id));
  }

  async listNeighborhoods(opts: { cityId?: string; citySlug?: string; portalId?: string; advertiserId?: string; withProperties?: boolean }): Promise<Neighborhood[]> {
    const city = opts.cityId ? CITIES.find((c) => c.id === opts.cityId) : opts.citySlug ? CITIES.find((c) => c.slug === opts.citySlug) : undefined;
    let base = city ? NEIGHBORHOODS.filter((b) => b.city_id === city.id) : NEIGHBORHOODS;
    const portal = opts.portalId ? this.portal(opts.portalId) : undefined;
    if (portal && !city) base = base.filter((b) => portal.city_ids.includes(b.city_id));
    const properties = portal ? this.portalPublished(portal) : getStore().properties.filter((i) => i.status === "publicado" && i.active);
    const count = new Map<string, number>();
    for (const i of properties) {
      if (opts.advertiserId && i.advertiser_id !== opts.advertiserId) continue;
      count.set(i.neighborhood_id, (count.get(i.neighborhood_id) ?? 0) + 1);
    }
    return base
      .map((b) => ({ ...b, total_properties: count.get(b.id) ?? 0 }))
      .filter((b) => !opts.withProperties || b.total_properties > 0)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  async listTypes() {
    return TYPES;
  }
  async listAmenities() {
    return AMENITIES;
  }
  async listPlans() {
    return PLANS;
  }
  async getAdvertisingPriceTable() {
    return ADVERTISING_PRICE_TABLE;
  }

  // ------------------------------------------------------------------ público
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
    const portal = this.portal(portalId);
    return {
      total_properties: Math.max(this.portalPublished(portal).length, portal.total_properties),
      hero_image_url: photoUrl(`hero-${portal.slug}`, 1920, 900),
      banner_home: await this.getAdvertisement(portalId, "banner_home"),
      popup_home: await this.getAdvertisement(portalId, "popup_home"),
    };
  }

  async listFeatured(portalId: string) {
    const portal = this.portal(portalId);
    const rnd = createRandom(Number(portal.id.slice(-4)) || 1);
    return rnd
      .shuffle(this.portalPublished(portal).filter((i) => i.ad_type !== "normal" && i.photos.length))
      .slice(0, 12)
      .map((i) => this.summary(i));
  }

  async listMostListedNeighborhoods(portalId: string): Promise<MostListedNeighborhood[]> {
    const byNeighborhood = new Map<string, number>();
    for (const i of this.portalPublished(this.portal(portalId))) byNeighborhood.set(i.neighborhood_id, (byNeighborhood.get(i.neighborhood_id) ?? 0) + 1);
    return [...byNeighborhood.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([id]) => {
        const neighborhood = NEIGHBORHOODS.find((b) => b.id === id)!;
        const city = CITIES.find((c) => c.id === neighborhood.city_id)!;
        return { neighborhood: { ...neighborhood, total_properties: byNeighborhood.get(id)! }, city: city, href: searchLink({ city: city.slug, neighborhoods: [neighborhood.slug] }) };
      });
  }

  async listPropertyPhotos(portalId: string, slugOrId: string) {
    const portal = this.portal(portalId);
    const property = this.portalPublished(portal).find(
      (i) => i.slug === slugOrId || i.id === slugOrId || i.code.toLowerCase() === slugOrId.toLowerCase(),
    );
    if (!property) return [];
    return [...property.photos].sort((a, b) => Number(b.main) - Number(a.main) || a.order - b.order);
  }

  async listRelated(portalId: string, slugOrId: string) {
    const portal = this.portal(portalId);
    const property = getStore().properties.find((i) => i.slug === slugOrId || i.id === slugOrId || i.code.toLowerCase() === slugOrId.toLowerCase());
    if (!property) return [];
    const goal: Goal = property.sale_price ? "comprar" : property.rent_price ? "alugar" : "temporada";
    const price = priceByGoal(property, goal) ?? 0;
    return this.portalPublished(portal)
      .filter((i) => i.id !== property.id && i.type_id === property.type_id && i.city_id === property.city_id && priceByGoal(i, goal))
      .map((i) => ({ i, dist: Math.abs((priceByGoal(i, goal) ?? 0) - price) }))
      .sort((x, y) => x.dist - y.dist)
      .slice(0, 6)
      .map(({ i }) => this.summary(i));
  }

  async searchProperties(portalId: string, f: SearchFilters): Promise<SearchResult> {
    await delay();
    const portal = this.portal(portalId);
    const base = this.applyFilters(this.portalPublished(portal), f, true);
    const counters: Record<Goal, number> = {
      comprar: base.filter((i) => i.sale_price).length,
      alugar: base.filter((i) => i.rent_price).length,
      temporada: base.filter((i) => i.seasonal_price).length,
    };
    const filtered = this.applyFilters(base, f);
    const maximumValue = Math.max(0, ...base.map((i) => priceByGoal(i, f.goal) ?? 0));
    const sorted = [...filtered].sort((a, b) => {
      if (AD_TYPE_RANK[a.ad_type] !== AD_TYPE_RANK[b.ad_type]) return AD_TYPE_RANK[b.ad_type] - AD_TYPE_RANK[a.ad_type];
      const fa = a.photos.length > 0 ? 1 : 0;
      const fb = b.photos.length > 0 ? 1 : 0;
      if (fa !== fb) return fb - fa;
      if (f.sorting === "menor_preco") return (priceByGoal(a, f.goal) ?? 0) - (priceByGoal(b, f.goal) ?? 0);
      if (f.sorting === "maior_preco") return (priceByGoal(b, f.goal) ?? 0) - (priceByGoal(a, f.goal) ?? 0);
      return b.updated_at.localeCompare(a.updated_at);
    });
    getStore().searches.push({ portal_id: portalId, goal: f.goal, type: f.types?.length === 1 ? f.types[0] : undefined, city: f.city, neighborhood: f.neighborhoods?.[0], data: new Date().toISOString() });
    const paged = paginate(sorted, f.page, f.per_page);
    const title = this.searchTitle(f, portal);
    return {
      ...paged,
      results: paged.results.map((i) => this.summary(i)),
      counters,
      max_value: maximumValue,
      title,
      seo_description: `${title}. ${paged.total} imóveis encontrados no ${portal.name}. Casas, apartamentos, terrenos e sítios com fotos, preços e contato direto com o anunciante.`,
    };
  }

  async getProperty(portalId: string, slugOrId: string, opts: { preview?: boolean; advertiserId?: string } = {}): Promise<PropertyDetail | null> {
    const portal = this.portal(portalId);
    const all = getStore().properties;
    const property = all.find((i) => i.slug === slugOrId || i.id === slugOrId || i.code.toLowerCase() === slugOrId.toLowerCase());
    if (!property) return null;
    const published = this.portalPublished(portal).some((i) => i.id === property.id);
    const canPreview = opts.preview && opts.advertiserId === property.advertiser_id;
    if (!published && !canPreview) return null;
    const a = this.advertiser(property.advertiser_id);
    if (!a) return null;
    if (!opts.preview) property.views += 1;

    const city = CITIES.find((c) => c.id === property.city_id)!;
    const neighborhood = NEIGHBORHOODS.find((b) => b.id === property.neighborhood_id)!;
    const type = TYPES.find((t) => t.id === property.type_id)!;
    const links: PopularSearch[] = GOALS.flatMap((o) => [
      { label: `${o.label} ${type.name} em ${neighborhood.name}`, href: searchLink({ goal: o.value, types: [type.slug], city: city.slug, neighborhoods: [neighborhood.slug] }), total: 0 },
      { label: `${o.label} ${type.name} em ${city.name}`, href: searchLink({ goal: o.value, types: [type.slug], city: city.slug }), total: 0 },
    ]).concat([{ label: `Todos os imóveis em ${neighborhood.name}`, href: searchLink({ city: city.slug, neighborhoods: [neighborhood.slug] }), total: 0 }]);

    return { property, advertiser: this.advertiserSummary(a, portal), links_relacionados: links };
  }

  async listPropertiesByIds(portalId: string, ids: string[]) {
    const portal = this.portal(portalId);
    const set = new Set(ids);
    return this.portalPublished(portal).filter((i) => set.has(i.id)).map((i) => this.summary(i));
  }

  async listAdvertisers(portalId: string) {
    const portal = this.portal(portalId);
    const visible = visiblePortals(portal);
    const rnd = createRandom(Date.now() % 100000);
    const list = rnd.shuffle(getStore().advertisers.filter((a) => a.active && a.agency_page && visible.has(a.portal_id)));
    return {
      imobiliarias: list.filter((a) => a.type === "imobiliaria").map((a) => this.advertiserSummary(a, portal)),
      corretores: list.filter((a) => a.type === "corretor").map((a) => this.advertiserSummary(a, portal)),
    };
  }

  async getPublicAdvertiser(portalId: string, slug: string) {
    const portal = this.portal(portalId);
    const a = getStore().advertisers.find((x) => x.slug === slug && x.active);
    if (!a || !a.hotsite) return null;
    return this.advertiserSummary(a, portal);
  }

  async listPosts(page: number, perPage = 9) {
    return paginate([...POSTS].sort((a, b) => b.published_at.localeCompare(a.published_at)), page, perPage);
  }
  async getPost(slug: string) {
    return POSTS.find((p) => p.slug === slug) ?? null;
  }
  async listTips() {
    return TIPS.filter((d) => d.active);
  }

  async getAdvertisement(portalId: string, category: Advertisement["category"]) {
    const now = new Date().toISOString();
    return ADVERTISEMENTS.find((p) => p.portal_id === portalId && p.category === category && p.active && p.start <= now && p.end >= now) ?? null;
  }

  async getPopularSearches(portalId: string, limit = 15): Promise<PopularSearch[]> {
    const portal = this.portal(portalId);
    const publishedItems = this.portalPublished(portal);
    const groups = new Map<string, { label: string; href: string; total: number }>();
    for (const i of publishedItems) {
      const goal: Goal = i.sale_price ? "comprar" : i.rent_price ? "alugar" : "temporada";
      const obj = GOALS.find((o) => o.value === goal)!;
      const type = TYPES.find((t) => t.id === i.type_id)!;
      const city = CITIES.find((c) => c.id === i.city_id)!;
      const neighborhood = NEIGHBORHOODS.find((b) => b.id === i.neighborhood_id)!;
      const key = `${goal}|${type.id}|${neighborhood.id}`;
      const current = groups.get(key) ?? {
        label: `${type.name} ${obj.titleLabel} em ${neighborhood.name}, ${city.name} - ${city.uf}`,
        href: searchLink({ goal, types: [type.slug], city: city.slug, neighborhoods: [neighborhood.slug] }),
        total: 0,
      };
      current.total += 1;
      groups.set(key, current);
    }
    return [...groups.values()].sort((a, b) => b.total - a.total).slice(0, limit);
  }

  async recordClick(input: { propertyId?: string; advertiserId: string; type: "telefone" | "whatsapp" }) {
    getStore().clicks.push({ property_id: input.propertyId ?? null, advertiser_id: input.advertiserId, type: input.type, data: new Date().toISOString() });
  }

  async recordAdvertisementClick(advertisementId: string) {
    return ADVERTISEMENTS.find((p) => p.id === advertisementId)?.link ?? null;
  }

  // -------------------------------------------------------- formulários públicos
  async sendContact(portalId: string, payload: ContactPayload): Promise<ActionResult> {
    await delay(300);
    getStore().contacts.push({ id: nextId("ctt"), portal_id: portalId, ...payload, created_at: new Date().toISOString() });
    return { ok: true, message: "Mensagem enviada. Responderemos em breve." };
  }

  async sendInquiry(portalId: string, payload: InquiryPayload): Promise<ActionResult> {
    await delay(300);
    const property = getStore().properties.find((i) => i.id === payload.property_id);
    if (!property) return { ok: false, message: "Imóvel não encontrado." };
    const msg: Message = {
      id: nextId("msg"),
      advertiser_id: property.advertiser_id,
      property_id: property.id,
      property_code: property.code,
      property_title: property.title,
      portal_id: portalId,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      message: payload.message,
      preferences: payload.preferences,
      origin: "imovel",
      created_at: new Date().toISOString(),
    };
    getStore().messages.unshift(msg);
    return { ok: true, message: "Sua mensagem foi enviada ao anunciante." };
  }

  async sendPropertyRequest(portalId: string, payload: PropertyRequestPayload): Promise<ActionResult> {
    await delay(300);
    const created: PropertyRequest = { id: nextId("enc"), portal_id: portalId, created_at: new Date().toISOString(), ...payload };
    getStore().property_requests.unshift(created);
    return { ok: true, message: payload.partner ? "Encomenda enviada às imobiliárias parceiras." : "Encomenda registrada. Entraremos em contato." };
  }

  async sendLeadSite(portalId: string, payload: LeadSitePayload): Promise<ActionResult> {
    await delay(300);
    getStore().leads.push({ id: nextId("lead"), portal_id: portalId, ...payload, created_at: new Date().toISOString() });
    return { ok: true, message: "Recebemos seu interesse. Nossa equipe vai entrar em contato." };
  }

  // -------------------------------------------------------------------- conta
  private session(a: Advertiser): UserSession {
    return { advertiser_id: a.id, name: a.name, email: a.email, type: a.type, plan_id: a.plan_id, auto_import: Boolean(a.url_xml) };
  }

  async login(email: string, password: string): Promise<ActionResult<UserSession>> {
    await delay(300);
    const u = getStore().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) return { ok: false, message: "E-mail ou senha inválidos." };
    const a = this.advertiser(u.advertiser_id);
    if (!a || !a.active) return { ok: false, message: "Cadastro inativo. Entre em contato com o portal." };
    return { ok: true, data: this.session(a) };
  }

  async signUp(portalId: string, payload: SignupPayload): Promise<ActionResult<UserSession>> {
    await delay(400);
    const s = getStore();
    if (s.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      return { ok: false, errors: { email: ["Já existe um cadastro com este e-mail."] } };
    }
    const plan = PLANS.find((p) => p.id === payload.plan_id);
    if (!plan) return { ok: false, errors: { plan_id: ["Plano inválido."] } };
    const id = nextId("anunc");
    const a: Advertiser = {
      id,
      slug: `${slugify(payload.name)}-${id.slice(-4)}`,
      type: payload.type,
      name: payload.name,
      document: payload.document,
      email: payload.email,
      phone: payload.phone,
      phone2: payload.phone2 ?? null,
      whatsapp: payload.phone2 ?? payload.phone,
      logo_url: null,
      creci: payload.creci ?? null,
      contact: payload.contact ?? null,
      site: payload.site ?? null,
      address: payload.address ?? null,
      plan_id: plan.id,
      portal_id: portalId,
      active: true,
      hotsite: plan.hotsite,
      agency_page: plan.agency_page && payload.type !== "proprietario",
      receives_requests: plan.property_request,
      url_xml: null,
      registered_at: new Date().toISOString(),
    };
    s.advertisers.push(a);
    s.users.push({ advertiser_id: id, email: payload.email, password: payload.password });
    return { ok: true, data: this.session(a), message: plan.monthly_price ? "Cadastro recebido. Seu plano será ativado após confirmação." : "Cadastro realizado com sucesso." };
  }

  async recoverPassword(email: string): Promise<ActionResult> {
    await delay(300);
    return { ok: true, message: `Se ${email} estiver cadastrado, enviamos um link para redefinir a senha.` };
  }

  async resetPassword(email: string, _hash: string, newPassword: string): Promise<ActionResult> {
    const u = getStore().users.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u) return { ok: false, message: "Link inválido ou expirado." };
    u.password = newPassword;
    return { ok: true, message: "Senha redefinida. Faça login com a nova senha." };
  }

  async getCurrentSession(_accessToken: string | null, advertiserId: string | null) {
    return advertiserId ? this.getSessionByAdvertiser(advertiserId) : null;
  }

  async endSession() {}

  async changePassword(advertiserId: string, current: string, newPassword: string): Promise<ActionResult> {
    const u = getStore().users.find((x) => x.advertiser_id === advertiserId);
    if (!u) return { ok: false, message: "Usuário não encontrado." };
    if (u.password !== current) return { ok: false, errors: { current_password: ["Senha atual incorreta."] } };
    u.password = newPassword;
    return { ok: true, message: "Senha alterada com sucesso." };
  }

  async getSessionByAdvertiser(advertiserId: string) {
    const a = this.advertiser(advertiserId);
    return a && a.active ? this.session(a) : null;
  }

  // ------------------------------------------------------------------- painel
  async getAdvertiser(advertiserId: string) {
    return this.advertiser(advertiserId);
  }

  async updateProfile(advertiserId: string, payload: ProfilePayload): Promise<ActionResult<Advertiser>> {
    const s = getStore();
    const a = this.advertiser(advertiserId);
    if (!a) return { ok: false, message: "Anunciante não encontrado." };
    if (s.users.some((u) => u.advertiser_id !== advertiserId && u.email.toLowerCase() === payload.email.toLowerCase())) {
      return { ok: false, errors: { email: ["Este e-mail já está em uso."] } };
    }
    Object.assign(a, payload);
    const u = s.users.find((x) => x.advertiser_id === advertiserId);
    if (u) u.email = payload.email;
    return { ok: true, data: a, message: "Cadastro atualizado." };
  }

  async getPlanUsage(advertiserId: string): Promise<PlanUsage> {
    const a = this.advertiser(advertiserId);
    const plan = PLANS.find((p) => p.id === a?.plan_id) ?? PLANS[0]!;
    const my = getStore().properties.filter((i) => i.advertiser_id === advertiserId);
    return { plan, properties_used: my.filter((i) => i.active).length, featured_used: my.filter((i) => i.active && i.ad_type !== "normal").length };
  }

  async listMyProperties(advertiserId: string, f: MyPropertiesFilters): Promise<Paginated<Property>> {
    const type = f.type ? TYPES.find((t) => t.slug === f.type) : undefined;
    const city = f.city ? CITIES.find((c) => c.slug === f.city) : undefined;
    const neighborhood = f.neighborhood ? NEIGHBORHOODS.find((b) => b.slug === f.neighborhood) : undefined;
    const list = getStore()
      .properties.filter((i) => i.advertiser_id === advertiserId)
      .filter((i) => {
        if (f.search && !`${i.code} ${i.title}`.toLowerCase().includes(f.search.toLowerCase())) return false;
        if (f.goal && !priceByGoal(i, f.goal)) return false;
        if (type && i.type_id !== type.id) return false;
        if (city && i.city_id !== city.id) return false;
        if (neighborhood && i.neighborhood_id !== neighborhood.id) return false;
        if (f.status === "ativo" && !(i.active && i.status === "publicado")) return false;
        if (f.status === "inativo" && i.active) return false;
        if (f.status === "rascunho" && i.status !== "rascunho") return false;
        return true;
      })
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    return paginate(list, f.page, f.per_page);
  }

  async getMyProperty(advertiserId: string, propertyId: string) {
    return getStore().properties.find((i) => i.id === propertyId && i.advertiser_id === advertiserId) ?? null;
  }

  private buildProperty(advertiser: Advertiser, payload: PropertyPayload, base?: Property): ActionResult<Property> {
    const type = TYPES.find((t) => t.id === payload.type_id);
    const city = CITIES.find((c) => c.id === payload.city_id);
    const neighborhood = NEIGHBORHOODS.find((b) => b.id === payload.neighborhood_id);
    const errors: Record<string, string[]> = {};
    if (!type) errors.type_id = ["Tipo inválido."];
    if (!city) errors.city_id = ["Cidade inválida."];
    if (!neighborhood) errors.neighborhood_id = ["Bairro inválido."];
    if (!payload.sale_price && !payload.rent_price && !payload.seasonal_price) errors.sale_price = ["Informe ao menos um preço (venda, locação ou temporada)."];
    const s = getStore();
    const codeInUse = s.properties.some((i) => i.advertiser_id === advertiser.id && i.code.toLowerCase() === payload.code.toLowerCase() && i.id !== base?.id);
    if (codeInUse) errors.code = ["Você já tem um imóvel com este código."];
    const plan = PLANS.find((p) => p.id === advertiser.plan_id)!;
    const my = s.properties.filter((i) => i.advertiser_id === advertiser.id && i.id !== base?.id);
    if (payload.active && my.filter((i) => i.active).length >= plan.properties) errors.active = [`Seu plano permite ${plan.properties} imóveis ativos.`];
    if (payload.ad_type !== "normal" && my.filter((i) => i.active && i.ad_type !== "normal").length >= plan.featured) errors.ad_type = [`Seu plano permite ${plan.featured} destaques.`];
    if (Object.keys(errors).length) return { ok: false, errors, message: "Verifique os campos destacados." };

    const goalTitle = payload.sale_price ? "à venda" : payload.rent_price ? "para alugar" : "para temporada";
    const title = `${type!.name} ${goalTitle} em ${neighborhood!.name}, ${city!.name} - ${city!.uf}`;
    const now = new Date().toISOString();
    const property: Property = {
      ...(base ?? {
        id: nextId("imovel"),
        advertiser_id: advertiser.id,
        portal_id: advertiser.portal_id,
        photos: [],
        main_photo_url: null,
        views: 0,
        created_at: now,
        status: "publicado",
      }),
      ...payload,
      title,
      slug: `${slugify(title)}-${payload.code.toLowerCase()}`,
      type_name: type!.name,
      city_name: city!.name,
      neighborhood_name: neighborhood!.name,
      uf: city!.uf,
      status: "publicado",
      updated_at: now,
    };
    if (base) Object.assign(base, property);
    else s.properties.unshift(property);
    return { ok: true, data: base ?? property, message: base ? "Imóvel atualizado." : "Imóvel cadastrado." };
  }

  async createProperty(advertiserId: string, payload: PropertyPayload) {
    const a = this.advertiser(advertiserId);
    if (!a) return { ok: false, message: "Anunciante não encontrado." };
    return this.buildProperty(a, payload);
  }

  async updateProperty(advertiserId: string, propertyId: string, payload: PropertyPayload) {
    const a = this.advertiser(advertiserId);
    const base = await this.getMyProperty(advertiserId, propertyId);
    if (!a || !base) return { ok: false, message: "Imóvel não encontrado." };
    return this.buildProperty(a, payload, base);
  }

  async deleteProperty(advertiserId: string, propertyId: string): Promise<ActionResult> {
    const s = getStore();
    const idx = s.properties.findIndex((i) => i.id === propertyId && i.advertiser_id === advertiserId);
    if (idx < 0) return { ok: false, message: "Imóvel não encontrado." };
    s.properties.splice(idx, 1);
    return { ok: true, message: "Imóvel excluído." };
  }

  private async withPhotos(advertiserId: string, propertyId: string, fn: (i: Property) => ActionResult<Property> | void): Promise<ActionResult<Property>> {
    const i = await this.getMyProperty(advertiserId, propertyId);
    if (!i) return { ok: false, message: "Imóvel não encontrado." };
    const r = fn(i);
    if (r) return r;
    i.photos.forEach((f, idx) => (f.order = idx + 1));
    if (i.photos.length && !i.photos.some((f) => f.main)) i.photos[0]!.main = true;
    i.main_photo_url = i.photos.find((f) => f.main)?.mini_url ?? null;
    i.updated_at = new Date().toISOString();
    return { ok: true, data: i };
  }

  async addPhotos(advertiserId: string, propertyId: string, urls: string[]) {
    const a = this.advertiser(advertiserId);
    const plan = PLANS.find((p) => p.id === a?.plan_id)!;
    return this.withPhotos(advertiserId, propertyId, (i) => {
      if (i.photos.length + urls.length > plan.photos) return { ok: false, message: `Seu plano permite ${plan.photos} fotos por imóvel.` };
      for (const url of urls) {
        const id = nextId("foto");
        i.photos.push({ id, url, mini_url: url, order: i.photos.length + 1, main: i.photos.length === 0 });
      }
    });
  }

  async removePhoto(advertiserId: string, propertyId: string, photoId: string) {
    return this.withPhotos(advertiserId, propertyId, (i) => {
      i.photos = i.photos.filter((f) => f.id !== photoId);
    });
  }

  async removeAllPhotos(advertiserId: string, propertyId: string) {
    return this.withPhotos(advertiserId, propertyId, (i) => {
      i.photos = [];
    });
  }

  async setMainPhoto(advertiserId: string, propertyId: string, photoId: string) {
    return this.withPhotos(advertiserId, propertyId, (i) => {
      i.photos.forEach((f) => (f.main = f.id === photoId));
    });
  }

  async reorderPhotos(advertiserId: string, propertyId: string, photoIds: string[]) {
    return this.withPhotos(advertiserId, propertyId, (i) => {
      const map = new Map(i.photos.map((f) => [f.id, f]));
      i.photos = photoIds.map((id) => map.get(id)).filter((f): f is NonNullable<typeof f> => Boolean(f)).concat(i.photos.filter((f) => !photoIds.includes(f.id)));
    });
  }

  async listMessages(advertiserId: string, opts: { start?: string; end?: string; page: number; per_page: number }) {
    const list = getStore()
      .messages.filter((m) => m.advertiser_id === advertiserId)
      .filter((m) => (!opts.start || m.created_at >= opts.start) && (!opts.end || m.created_at.slice(0, 10) <= opts.end))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return paginate(list, opts.page, opts.per_page);
  }

  async listReceivedPropertyRequests(advertiserId: string) {
    const a = this.advertiser(advertiserId);
    if (!a?.receives_requests) return [];
    return getStore().property_requests.filter((e) => e.partner && e.portal_id === a.portal_id);
  }

  async getMonthlyStatistics(advertiserId: string, months = 3): Promise<MonthlyStatistic[]> {
    const s = getStore();
    const today = new Date(dateAgo(0));
    const out: MonthlyStatistic[] = [];
    for (let k = 0; k < months; k++) {
      const d = new Date(today.getFullYear(), today.getMonth() - k, 1);
      const yearMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const inMonth = (iso: string) => iso.startsWith(yearMonth);
      const rnd = createRandom(Number(advertiserId.slice(-6).replace(/\D/g, "") || "1") + k);
      out.push({
        year_month: yearMonth,
        properties: s.properties.filter((i) => i.advertiser_id === advertiserId && i.active).length,
        views: s.properties.filter((i) => i.advertiser_id === advertiserId).reduce((acc, i) => acc + Math.round(i.views * (0.25 + rnd.next() * 0.2)), 0),
        phone_clicks: s.clicks.filter((c) => c.advertiser_id === advertiserId && c.type === "telefone" && inMonth(c.data)).length,
        whatsapp_clicks: s.clicks.filter((c) => c.advertiser_id === advertiserId && c.type === "whatsapp" && inMonth(c.data)).length,
        messages: s.messages.filter((m) => m.advertiser_id === advertiserId && inMonth(m.created_at)).length,
        property_requests: s.property_requests.filter((e) => e.partner && inMonth(e.created_at)).length,
      });
    }
    return out;
  }

  async getPeriodStatistics(advertiserId: string, start: string, end: string): Promise<PeriodStatistic> {
    const s = getStore();
    const inside = (iso: string) => iso.slice(0, 10) >= start && iso.slice(0, 10) <= end;
    const my = s.properties.filter((i) => i.advertiser_id === advertiserId);
    const clicks = s.clicks.filter((c) => c.advertiser_id === advertiserId && inside(c.data));
    const messages = s.messages.filter((m) => m.advertiser_id === advertiserId && inside(m.created_at));
    const property_requests = s.property_requests.filter((e) => e.partner && inside(e.created_at)).length;
    const days = Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1);
    const factor = Math.min(1, days / 240);
    const byProperty = my
      .map((i) => ({
        property_id: i.id,
        code: i.code,
        title: i.title,
        views: Math.round(i.views * factor),
        phone_clicks: clicks.filter((c) => c.property_id === i.id && c.type === "telefone").length,
        whatsapp_clicks: clicks.filter((c) => c.property_id === i.id && c.type === "whatsapp").length,
        messages: messages.filter((m) => m.property_id === i.id).length,
      }))
      .sort((a, b) => b.views - a.views);
    const phone = clicks.filter((c) => c.type === "telefone").length;
    const whatsapp = clicks.filter((c) => c.type === "whatsapp").length;
    return {
      advertiser_id: advertiserId,
      start,
      end,
      properties: my.filter((i) => i.active).length,
      views: byProperty.reduce((a, b) => a + b.views, 0),
      phone_clicks: phone,
      whatsapp_clicks: whatsapp,
      messages: messages.length,
      property_requests,
      total_leads: phone + whatsapp + messages.length + property_requests,
      by_property: byProperty,
    };
  }

  async getImportReport(advertiserId: string): Promise<ImportReport | null> {
    const a = this.advertiser(advertiserId);
    if (!a?.url_xml) return null;
    const my = getStore().properties.filter((i) => i.advertiser_id === advertiserId);
    const rnd = createRandom(my.length * 31);
    const invalid = rnd.sample(my, Math.min(3, my.length)).map((i, k) => ({
      code: `${i.code}-X${k + 1}`,
      reason: k === 0 ? "Cidade fora da área de cobertura do portal" : k === 1 ? "Imóvel rejeitado pela moderação" : "Tipo de imóvel não reconhecido",
    }));
    return {
      advertiser_id: advertiserId,
      url_xml: a.url_xml,
      last_import: dateAgo(0),
      total_xml: my.length + invalid.length,
      valid: my.length,
      invalid,
      errors: [{ data: dateAgo(2), message: "Foto não acessível em 1 imóvel (HTTP 404)." }],
    };
  }
}
