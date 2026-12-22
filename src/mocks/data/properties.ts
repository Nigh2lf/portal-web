import type { Property, PropertyPhoto, PropertyFee, AdType } from "@/lib/api/types";
import { slugify } from "@/lib/utils/format";
import { createRandom, dateAgo, photoUrl, uuidFake } from "../random";
import { ADVERTISERS } from "./advertisers";
import { NEIGHBORHOODS, CITIES } from "./locations";
import { PLANS } from "./plans";
import { PORTALS } from "./portals";
import { AMENITIES, TYPES, RESIDENTIAL_TYPES, LAND_TYPES } from "./types";

const rnd = createRandom(20261003);

const typeWeights: Array<[string, number]> = [
  ["Casa", 30], ["Apartamento", 28], ["Terreno Residencial", 8], ["Fazenda/Sítio", 7], ["Cobertura", 4],
  ["Chácara", 4], ["Sala", 4], ["Loja", 3], ["Imóvel Comercial", 3], ["Kitnet/Conjugado", 2], ["Studio", 2],
  ["Flat", 1], ["Galpão", 1], ["Área", 1], ["Terreno Comercial", 1], ["Pousada", 0.5], ["Hotel", 0.3], ["Haras", 0.3], ["Sobrelojas", 0.5],
];

function pickType() {
  const total = typeWeights.reduce((s, [, p]) => s + p, 0);
  let r = rnd.next() * total;
  for (const [name, p] of typeWeights) {
    r -= p;
    if (r <= 0) return TYPES.find((t) => t.name === name)!;
  }
  return TYPES[2]!;
}

const openings = [
  "Excelente oportunidade", "Imóvel impecável", "Localização privilegiada", "Ótimo para morar ou investir",
  "Raridade no bairro", "Pronto para morar", "Imóvel amplo e arejado", "Charme de serra com conforto urbano",
];
const details = [
  "Sala ampla com lareira, cozinha planejada e área de serviço independente.",
  "Varanda com vista para as montanhas e muito sol da manhã.",
  "Condomínio com portaria 24h, área verde e segurança.",
  "Acabamento de primeira, piso em porcelanato e esquadrias de alumínio.",
  "Terreno plano, murado, com água de nascente e acesso asfaltado.",
  "Próximo a comércio, escolas, farmácias e ponto de ônibus.",
  "Garagem coberta e espaço para hortas e animais.",
  "Documentação em dia, aceita financiamento bancário.",
  "Reformado recentemente, com hidráulica e elétrica novas.",
  "Ideal para quem busca tranquilidade sem abrir mão da praticidade.",
];
const closings = [
  "Agende sua visita e surpreenda-se.", "Entre em contato para mais informações.",
  "Aceita propostas. Fale com o anunciante.", "Não perca essa chance, agende uma visita hoje mesmo.",
];

function description(type: string, neighborhood: string, city: string) {
  const parts = [
    `${rnd.pick(openings)}: ${type.toLowerCase()} em ${neighborhood}, ${city}.`,
    ...rnd.sample(details, rnd.int(2, 4)),
    rnd.pick(closings),
  ];
  return `<p>${parts.slice(0, 2).join(" ")}</p><p>${parts.slice(2).join(" ")}</p>`;
}

function round(value: number, step: number) {
  return Math.round(value / step) * step;
}

function prices(type: string, area: number, cityId: string) {
  const cityFactor = cityId === "10" || cityId === "11" ? 1.6 : cityId === "1" ? 1.15 : 0.9;
  const base = LAND_TYPES.includes(type) ? area * 350 : area * 5200;
  const sale = round(base * cityFactor * (0.75 + rnd.next() * 0.7), 10000);
  const hasSale = rnd.chance(0.72);
  const hasRental = rnd.chance(hasSale ? 0.12 : 0.9) && !LAND_TYPES.includes(type);
  const hasSeason = !hasRental && rnd.chance(0.08) && ["Casa", "Fazenda/Sítio", "Chácara", "Apartamento", "Flat"].includes(type);
  return {
    sale_price: hasSale ? Math.max(sale, 60000) : null,
    rent_price: hasRental ? round(Math.max(sale * 0.0042, 700), 50) : null,
    seasonal_price: hasSeason ? round(Math.max(sale * 0.0012, 300), 50) : null,
  };
}

function photos(seed: string, qty: number): PropertyPhoto[] {
  return Array.from({ length: qty }, (_, i) => ({
    id: `${seed}-f${i + 1}`,
    url: photoUrl(`${seed}-${i + 1}`, 1200, 800),
    mini_url: photoUrl(`${seed}-${i + 1}`, 480, 320),
    order: i + 1,
    main: i === 0,
  }));
}

function countByPlan(planId: string) {
  switch (planId) {
    case "1": return 1;
    case "3": return rnd.int(4, 8);
    case "4": return rnd.int(8, 14);
    case "5": return rnd.int(10, 16);
    default: return rnd.int(14, 20);
  }
}

export function generateProperties(): Property[] {
  const list: Property[] = [];
  let n = 0;
  for (const advertiser of ADVERTISERS) {
    const plan = PLANS.find((p) => p.id === advertiser.plan_id)!;
    const portal = PORTALS.find((p) => p.id === advertiser.portal_id)!;
    const qty = countByPlan(plan.id);
    let featuredRemaining = plan.featured;

    for (let k = 0; k < qty; k++) {
      n++;
      const type = pickType();
      const cityId = portal.main_city_id && rnd.chance(0.78) ? portal.main_city_id : rnd.pick(portal.city_ids);
      const city = CITIES.find((c) => c.id === cityId)!;
      const neighborhood = rnd.pick(NEIGHBORHOODS.filter((b) => b.city_id === cityId));
      const residential = RESIDENTIAL_TYPES.includes(type.name);
      const land = LAND_TYPES.includes(type.name);
      const bedrooms = residential ? (type.name === "Kitnet/Conjugado" || type.name === "Studio" ? 1 : rnd.int(1, 5)) : 0;
      const suites = residential ? Math.min(bedrooms, rnd.int(0, 2)) : 0;
      const bathrooms = residential ? Math.max(1, suites + rnd.int(0, 2)) : land ? 0 : rnd.int(1, 2);
      const parkingSpaces = land ? 0 : rnd.int(0, residential ? 4 : 2);
      const builtArea = land ? null : residential ? rnd.int(35, 450) : rnd.int(25, 600);
      const areaTotal = land ? rnd.int(300, 20000) : ["Casa", "Fazenda/Sítio", "Chácara", "Haras", "Pousada"].includes(type.name) ? rnd.int(200, 30000) : builtArea;
      const p = prices(type.name, builtArea ?? areaTotal ?? 100, cityId);
      if (!p.sale_price && !p.rent_price && !p.seasonal_price) p.sale_price = 250000;
      const insideCondo = rnd.chance(residential ? 0.45 : 0.15);
      const type_ad: AdType = featuredRemaining > 0 && rnd.chance(0.35) ? (featuredRemaining--, rnd.chance(0.2) ? "superdestaque" : "destaque") : "normal";
      const fees: PropertyFee[] = [];
      if (rnd.chance(0.7)) fees.push({ description: "IPTU", value: round((p.sale_price ?? 300000) * 0.0008, 10), note: "anual" });
      if (insideCondo) fees.push({ description: "Condomínio", value: round(rnd.int(250, 1800), 10), note: "mensal" });
      const goalTitle = p.sale_price ? "à venda" : p.rent_price ? "para alugar" : "para temporada";
      const title = `${type.name} ${goalTitle} em ${neighborhood.name}, ${city.name} - ${city.uf}`;
      const code = `${advertiser.name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()}${String(1000 + n)}`;
      const days = rnd.int(0, 240);
      const seed = `imv-${n}`;

      list.push({
        id: uuidFake("imovel", n),
        code,
        slug: `${slugify(title)}-${code.toLowerCase()}`,
        title,
        advertiser_id: advertiser.id,
        portal_id: portal.id,
        active: rnd.chance(0.95),
        ad_type: type_ad,
        status: rnd.chance(0.94) ? "publicado" : "rascunho",
        type_id: type.id,
        type_name: type.name,
        city_id: city.id,
        city_name: city.name,
        neighborhood_id: neighborhood.id,
        neighborhood_name: neighborhood.name,
        uf: city.uf,
        bedrooms,
        suites,
        bathrooms,
        parking_spaces: parkingSpaces,
        built_area: builtArea,
        area_total: areaTotal,
        description: description(type.name, neighborhood.name, city.name),
        amenities: land ? [] : rnd.sample(AMENITIES.filter((i) => i.scope === "imovel").map((i) => i.name), rnd.int(2, 8)),
        condo_amenities: insideCondo ? rnd.sample(AMENITIES.filter((i) => i.scope === "condominio").map((i) => i.name), rnd.int(2, 6)) : [],
        in_condo: insideCondo,
        fees,
        ...p,
        photos: photos(seed, rnd.chance(0.08) ? 0 : rnd.int(3, Math.min(plan.photos, 12))),
        main_photo_url: null,
        views: rnd.int(5, 900),
        created_at: dateAgo(days + rnd.int(0, 60)),
        updated_at: dateAgo(days),
      });
      const last = list[list.length - 1]!;
      last.main_photo_url = last.photos[0]?.mini_url ?? null;
    }
  }
  return list;
}
