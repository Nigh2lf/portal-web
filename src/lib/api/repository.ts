import type {
  Advertiser,
  AdvertiserSummary,
  Neighborhood,
  SearchFilters,
  SearchResult,
  SignupPayload,
  City,
  InquiryPayload,
  ContactPayload,
  Tip,
  PropertyRequest,
  PropertyRequestPayload,
  MonthlyStatistic,
  PeriodStatistic,
  MostListedNeighborhood,
  HomeData,
  HomeTop,
  Property,
  PropertyPhoto,
  PropertyPayload,
  PropertySummary,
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
  Advertisement,
  ImportReport,
  ActionResult,
  UserSession,
  AdvertisingPriceTable,
  PlanUsage,
} from "./types";

export interface PropertyDetail {
  property: Property;
  advertiser: AdvertiserSummary;
  links_relacionados: PopularSearch[];
}

export interface MyPropertiesFilters {
  search?: string;
  goal?: Goal;
  type?: string;
  city?: string;
  neighborhood?: string;
  status?: "ativo" | "inativo" | "rascunho";
  page: number;
  per_page: number;
}

/**
 * Contrato de acesso a dados do portal. Implementado por `src/mocks` (dados em
 * memória) e por `http-repository` (API Django). Páginas usam só esta interface.
 */
export interface PortalRepository {
  // Portal / tenant
  getPortalByHost(host: string): Promise<Portal | null>;
  getPortalBySlug(slug: string): Promise<Portal | null>;
  listPortals(): Promise<Portal[]>;

  // Catálogos
  listCities(portalId: string): Promise<City[]>;
  listNeighborhoods(opts: { cityId?: string; citySlug?: string; portalId?: string; advertiserId?: string; withProperties?: boolean }): Promise<Neighborhood[]>;
  listTypes(): Promise<PropertyType[]>;
  listAmenities(): Promise<Amenity[]>;
  listPlans(): Promise<Plan[]>;
  getAdvertisingPriceTable(): Promise<AdvertisingPriceTable[]>;

  // Público
  getHome(portalId: string): Promise<HomeData>;
  getHomeTop(portalId: string): Promise<HomeTop>;
  listFeatured(portalId: string): Promise<PropertySummary[]>;
  listMostListedNeighborhoods(portalId: string): Promise<MostListedNeighborhood[]>;
  listRelated(portalId: string, slugOrId: string): Promise<PropertySummary[]>;
  /** Fotos do imóvel, capa primeiro: o card da listagem busca só quando o visitante passa as fotos. */
  listPropertyPhotos(portalId: string, slugOrId: string): Promise<PropertyPhoto[]>;
  searchProperties(portalId: string, filters: SearchFilters): Promise<SearchResult>;
  getProperty(portalId: string, slugOrId: string, opts?: { preview?: boolean; advertiserId?: string }): Promise<PropertyDetail | null>;
  listPropertiesByIds(portalId: string, ids: string[]): Promise<PropertySummary[]>;
  listAdvertisers(portalId: string): Promise<{ imobiliarias: AdvertiserSummary[]; corretores: AdvertiserSummary[] }>;
  getPublicAdvertiser(portalId: string, slug: string): Promise<AdvertiserSummary | null>;
  listPosts(page: number, perPage?: number): Promise<Paginated<Post>>;
  getPost(slug: string): Promise<Post | null>;
  listTips(): Promise<Tip[]>;
  getAdvertisement(portalId: string, category: Advertisement["category"]): Promise<Advertisement | null>;
  getPopularSearches(portalId: string, limit?: number): Promise<PopularSearch[]>;
  recordClick(input: { propertyId?: string; advertiserId: string; type: "telefone" | "whatsapp" }): Promise<void>;
  recordAdvertisementClick(advertisementId: string): Promise<string | null>;

  // Formulários públicos
  sendContact(portalId: string, payload: ContactPayload): Promise<ActionResult>;
  sendInquiry(portalId: string, payload: InquiryPayload): Promise<ActionResult>;
  sendPropertyRequest(portalId: string, payload: PropertyRequestPayload): Promise<ActionResult>;
  sendLeadSite(portalId: string, payload: LeadSitePayload): Promise<ActionResult>;

  // Conta
  login(email: string, password: string): Promise<ActionResult<UserSession>>;
  signUp(portalId: string, payload: SignupPayload): Promise<ActionResult<UserSession>>;
  /** `siteUrl`: site em que o visitante está; o link do e-mail volta para ele. */
  recoverPassword(email: string, siteUrl?: string): Promise<ActionResult>;
  resetPassword(email: string, hash: string, newPassword: string): Promise<ActionResult>;
  changePassword(advertiserId: string, current: string, newPassword: string): Promise<ActionResult>;
  getSessionByAdvertiser(advertiserId: string): Promise<UserSession | null>;
  /** Modo API: sessão a partir do access token; modo mock delega a `getSessionByAdvertiser`. */
  getCurrentSession(accessToken: string | null, advertiserId: string | null): Promise<UserSession | null>;
  /** Modo API: invalida o refresh token no backend. */
  endSession(refreshToken: string | null): Promise<void>;

  // Painel
  getAdvertiser(advertiserId: string): Promise<Advertiser | null>;
  updateProfile(advertiserId: string, payload: ProfilePayload): Promise<ActionResult<Advertiser>>;
  getPlanUsage(advertiserId: string): Promise<PlanUsage>;
  listMyProperties(advertiserId: string, filters: MyPropertiesFilters): Promise<Paginated<Property>>;
  getMyProperty(advertiserId: string, propertyId: string): Promise<Property | null>;
  createProperty(advertiserId: string, payload: PropertyPayload): Promise<ActionResult<Property>>;
  updateProperty(advertiserId: string, propertyId: string, payload: PropertyPayload): Promise<ActionResult<Property>>;
  deleteProperty(advertiserId: string, propertyId: string): Promise<ActionResult>;
  addPhotos(advertiserId: string, propertyId: string, urls: string[]): Promise<ActionResult<Property>>;
  removePhoto(advertiserId: string, propertyId: string, photoId: string): Promise<ActionResult<Property>>;
  removeAllPhotos(advertiserId: string, propertyId: string): Promise<ActionResult<Property>>;
  setMainPhoto(advertiserId: string, propertyId: string, photoId: string): Promise<ActionResult<Property>>;
  reorderPhotos(advertiserId: string, propertyId: string, photoIds: string[]): Promise<ActionResult<Property>>;
  listMessages(advertiserId: string, opts: { start?: string; end?: string; page: number; per_page: number }): Promise<Paginated<Message>>;
  listReceivedPropertyRequests(advertiserId: string): Promise<PropertyRequest[]>;
  getMonthlyStatistics(advertiserId: string, months?: number): Promise<MonthlyStatistic[]>;
  getPeriodStatistics(advertiserId: string, start: string, end: string): Promise<PeriodStatistic>;
  getImportReport(advertiserId: string): Promise<ImportReport | null>;
}
