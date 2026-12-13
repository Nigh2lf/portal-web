import type { Advertiser } from "@/lib/api/types";
import { slugify } from "@/lib/utils/format";
import { dateAgo, uuidFake } from "../random";
import { PORTALS } from "./portals";

type Seed = {
  name: string;
  type: Advertiser["type"];
  creci?: string;
  plan: string;
  portal: number;
  hotsite?: boolean;
  xml?: boolean;
};

const seeds: Seed[] = [
  { name: "Tim Imóveis", type: "imobiliaria", creci: "6292-0", plan: "5", portal: 1, hotsite: true, xml: true },
  { name: "Iga Imóveis", type: "imobiliaria", creci: "J-380", plan: "4", portal: 1, hotsite: true },
  { name: "Itaipava Imobiliária", type: "imobiliaria", creci: "J-7692", plan: "5", portal: 1, hotsite: true, xml: true },
  { name: "RS Patrimônio Imóveis", type: "imobiliaria", creci: "J-5137/0", plan: "4", portal: 1, hotsite: true },
  { name: "Aica Imóveis", type: "imobiliaria", creci: "J-1872 RJ", plan: "3", portal: 1 },
  { name: "Imperial Administradora", type: "imobiliaria", creci: "J-4448", plan: "6", portal: 1, hotsite: true, xml: true },
  { name: "Sandri Imóveis", type: "imobiliaria", creci: "12833 J", plan: "4", portal: 1, hotsite: true },
  { name: "Oliveira Imóveis Itaipava", type: "imobiliaria", creci: "J-42064", plan: "3", portal: 1 },
  { name: "D'Angelo Imóveis", type: "imobiliaria", creci: "34693", plan: "4", portal: 1, hotsite: true },
  { name: "Indalécio Vilas Imóveis", type: "imobiliaria", creci: "16801", plan: "5", portal: 1, hotsite: true },
  { name: "Admoby - Imobiliária Digital", type: "imobiliaria", creci: "J-7405", plan: "4", portal: 1, hotsite: true, xml: true },
  { name: "Rocha Santos Imóveis", type: "imobiliaria", creci: "022.375/RJ", plan: "3", portal: 1 },
  { name: "Gelli Consultoria", type: "imobiliaria", creci: "J-5120", plan: "4", portal: 1, hotsite: true },
  { name: "Corretora Claudia Maria", type: "corretor", creci: "33.254", plan: "3", portal: 1 },
  { name: "Morar Itaipava", type: "corretor", creci: "17787", plan: "4", portal: 1, hotsite: true },
  { name: "Elas Corretoras Associadas", type: "corretor", creci: "J-7081", plan: "3", portal: 1 },
  { name: "Felipe Machado Imóveis", type: "corretor", creci: "071023", plan: "3", portal: 1 },
  { name: "Natália Warwar", type: "corretor", creci: "67757", plan: "3", portal: 1 },
  { name: "Alexandre Sorsonas", type: "corretor", creci: "41120", plan: "3", portal: 1 },
  { name: "Marcos Pereira", type: "proprietario", plan: "1", portal: 1 },
  { name: "Ana Lúcia Ferreira", type: "proprietario", plan: "1", portal: 1 },
  { name: "Serrana Imóveis Teresópolis", type: "imobiliaria", creci: "J-3310", plan: "4", portal: 2, hotsite: true },
  { name: "Alto Imóveis", type: "imobiliaria", creci: "J-2208", plan: "3", portal: 2 },
  { name: "Carla Mendes Corretora", type: "corretor", creci: "51234", plan: "3", portal: 2 },
  { name: "JF Prime Imóveis", type: "imobiliaria", creci: "J-MG 4410", plan: "4", portal: 3, hotsite: true },
  { name: "Granbery Imobiliária", type: "imobiliaria", creci: "J-MG 2201", plan: "3", portal: 3 },
  { name: "Friburgo Casas", type: "imobiliaria", creci: "J-6611", plan: "4", portal: 4, hotsite: true },
  { name: "Lumiar Imóveis & Sítios", type: "corretor", creci: "45870", plan: "3", portal: 4 },
];

const areaCodeByPortal: Record<number, string> = { 1: "24", 2: "21", 3: "32", 4: "22" };

export const ADVERTISERS: Advertiser[] = seeds.map((s, i) => {
  const n = i + 1;
  const slug = slugify(s.name);
  const ddd = areaCodeByPortal[s.portal] ?? "24";
  const fixed = `${ddd}2${String(200 + n).padStart(3, "0")}${String(1000 + n * 7).slice(-4)}`;
  const mobile = `${ddd}9${String(8000 + n * 13).slice(-4)}${String(1000 + n * 11).slice(-4)}`;
  const isIndividual = s.type !== "imobiliaria";
  return {
    id: uuidFake("anunc", n),
    slug,
    type: s.type,
    name: s.name,
    document: isIndividual ? `${String(10000000000 + n * 987654).slice(0, 11)}` : `${String(10000000000000 + n * 123456789).slice(0, 14)}`,
    email: `contato@${slug.replace(/-/g, "")}.com.br`,
    phone: fixed,
    phone2: s.type === "proprietario" ? null : mobile,
    whatsapp: mobile,
    logo_url: s.type === "proprietario" ? null : `/logos/${slug}.svg`,
    creci: s.creci ?? null,
    contact: s.type === "imobiliaria" ? ["Roberto", "Fernanda", "Luciana", "Paulo", "Mariana"][n % 5]! : null,
    site: s.type === "proprietario" ? null : `https://www.${slug.replace(/-/g, "")}.com.br`,
    address:
      s.type === "proprietario"
        ? null
        : s.portal === 1
          ? ["Estr. União e Indústria, 11.000 - Itaipava", "Rua do Imperador, 288 - Centro", "Av. Koeler, 45 - Centro", "Rua Teresa, 1.500 - Alto da Serra", "Estr. Bernardo Coutinho, 8.900 - Araras"][n % 5]!
          : "Rua Principal, 100 - Centro",
    plan_id: s.plan,
    portal_id: PORTALS[s.portal - 1]!.id,
    active: true,
    hotsite: Boolean(s.hotsite),
    agency_page: s.type !== "proprietario",
    receives_requests: ["4", "5", "6"].includes(s.plan),
    url_xml: s.xml ? `https://www.${slug.replace(/-/g, "")}.com.br/integracao/portal.xml` : null,
    registered_at: dateAgo(400 + n * 23),
  };
});

export function advertiserById(id: string) {
  return ADVERTISERS.find((a) => a.id === id);
}
export function advertiserBySlug(slug: string) {
  return ADVERTISERS.find((a) => a.slug === slug);
}
