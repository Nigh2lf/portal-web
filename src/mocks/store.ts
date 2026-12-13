import type { Advertiser, PropertyRequest, Property, Message } from "@/lib/api/types";
import { createRandom, dateAgo, uuidFake } from "./random";
import { ADVERTISERS } from "./data/advertisers";
import { generateProperties } from "./data/properties";

export interface ContactRecord {
  id: string;
  portal_id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface ClickRecord {
  property_id: string | null;
  advertiser_id: string;
  type: "telefone" | "whatsapp";
  data: string;
}

export interface SearchRecord {
  portal_id: string;
  goal: string;
  type?: string;
  city?: string;
  neighborhood?: string;
  data: string;
}

export interface MockUser {
  advertiser_id: string;
  email: string;
  password: string;
}

export interface MockState {
  properties: Property[];
  advertisers: Advertiser[];
  users: MockUser[];
  messages: Message[];
  property_requests: PropertyRequest[];
  contacts: ContactRecord[];
  clicks: ClickRecord[];
  searches: SearchRecord[];
  leads: Array<{ id: string; portal_id: string; name: string; email: string; phone: string; agency: string; created_at: string }>;
  seq: number;
}

const leadNames = ["Carlos Henrique", "Juliana Prado", "Roberta Lima", "Fábio Nascimento", "Patrícia Gomes", "Eduardo Ramos", "Camila Duarte", "Thiago Moreira", "Larissa Pinto", "Renato Alves"];
const leadTexts = [
  "Olá, tenho interesse neste imóvel. Podemos agendar uma visita?",
  "Gostaria de saber se o valor é negociável e se aceita financiamento.",
  "O imóvel ainda está disponível? Qual o valor do condomínio?",
  "Tenho interesse em alugar. Quais são as garantias aceitas?",
  "Poderia me enviar mais fotos e a planta do imóvel?",
];

function generateMessages(properties: Property[]): Message[] {
  const rnd = createRandom(777);
  const publishedItems = properties.filter((i) => i.status === "publicado");
  return Array.from({ length: 420 }, (_, i) => {
    const property = rnd.pick(publishedItems);
    const name = rnd.pick(leadNames);
    const days = rnd.int(0, 120);
    return {
      id: uuidFake("msg", i + 1),
      advertiser_id: property.advertiser_id,
      property_id: property.id,
      property_code: property.code,
      property_title: property.title,
      portal_id: property.portal_id,
      name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@email.com`,
      phone: `24 9${rnd.int(1000, 9999)}-${rnd.int(1000, 9999)}`,
      message: rnd.pick(leadTexts),
      preferences: rnd.sample(["whatsapp", "telefone", "email"] as const, rnd.int(1, 2)),
      origin: rnd.chance(0.85) ? "imovel" : "hotsite",
      created_at: dateAgo(days),
    };
  });
}

function generateClicks(properties: Property[]): ClickRecord[] {
  const rnd = createRandom(888);
  const publishedItems = properties.filter((i) => i.status === "publicado");
  return Array.from({ length: 2600 }, () => {
    const property = rnd.pick(publishedItems);
    return {
      property_id: property.id,
      advertiser_id: property.advertiser_id,
      type: rnd.chance(0.55) ? "whatsapp" : "telefone",
      data: dateAgo(rnd.int(0, 120)),
    };
  });
}

function generatePropertyRequests(): PropertyRequest[] {
  const rnd = createRandom(999);
  return Array.from({ length: 36 }, (_, i) => {
    const name = rnd.pick(leadNames);
    return {
      id: uuidFake("enc", i + 1),
      portal_id: uuidFake("portal", rnd.chance(0.7) ? 1 : rnd.int(2, 4)),
      name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@email.com`,
      phone: `24 9${rnd.int(1000, 9999)}-${rnd.int(1000, 9999)}`,
      goal: rnd.chance(0.7) ? "comprar" : "alugar",
      type_id: String(rnd.int(1, 5)),
      city_id: "1",
      neighborhood_id: String(rnd.int(1, 20)),
      min_value: rnd.int(2, 6) * 100000,
      max_value: rnd.int(7, 15) * 100000,
      in_condo: rnd.chance(0.5) ? true : null,
      resource: rnd.pick(["financiamento", "a_vista", "fgts", null] as const),
      message: "Procuro imóvel com pelo menos 3 quartos e garagem.",
      partner: rnd.chance(0.6),
      created_at: dateAgo(rnd.int(0, 90)),
    };
  });
}

function createState(): MockState {
  const properties = generateProperties();
  return {
    properties,
    advertisers: ADVERTISERS.map((a) => ({ ...a })),
    users: ADVERTISERS.map((a) => ({ advertiser_id: a.id, email: a.email, password: "123456" })),
    messages: generateMessages(properties),
    property_requests: generatePropertyRequests(),
    contacts: [],
    clicks: generateClicks(properties),
    searches: [],
    leads: [],
    seq: 100000,
  };
}

const key = "__portal_mock_state__";
type G = typeof globalThis & { [key]?: MockState };

/** Estado único por processo; sobrevive ao HMR do Next em desenvolvimento. */
export function getStore(): MockState {
  const g = globalThis as G;
  if (!g[key]) g[key] = createState();
  return g[key]!;
}

export function nextId(prefix: string) {
  const s = getStore();
  s.seq += 1;
  return uuidFake(prefix, s.seq);
}

export function resetStore() {
  (globalThis as G)[key] = createState();
}
