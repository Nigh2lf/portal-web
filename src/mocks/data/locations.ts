import type { Neighborhood, City } from "@/lib/api/types";
import { slugify } from "@/lib/utils/format";

const city = (id: string, name: string, uf = "RJ"): City => ({ id, name, uf, slug: slugify(name) });

export const CITIES: City[] = [
  city("1", "Petrópolis"),
  city("2", "Areal"),
  city("3", "Paraíba do Sul"),
  city("4", "Três Rios"),
  city("5", "Teresópolis"),
  city("6", "Juiz de Fora", "MG"),
  city("7", "Nova Friburgo"),
  city("8", "Paty do Alferes"),
  city("9", "São José do Vale do Rio Preto"),
  city("10", "Rio de Janeiro"),
  city("11", "Niterói"),
  city("12", "Cabo Frio"),
  city("13", "Guapimirim"),
];

const neighborhoodsByCity: Record<string, string[]> = {
  "1": [
    "Itaipava", "Centro", "Corrêas", "Araras", "Quitandinha", "Nogueira", "Pedro do Rio", "Bingen",
    "Alto da Serra", "Mosela", "Valparaíso", "Secretário", "Samambaia", "Retiro", "Morin",
    "Quarteirão Ingelheim", "Castelânea", "Carangola", "Cascatinha", "Bonsucesso", "Posse",
    "Fazenda Inglesa", "Duarte da Silveira", "Vale do Cuiabá", "Coronel Veiga", "Caxambu", "Vila Militar",
  ],
  "2": ["Centro", "Alberto Torres"],
  "3": ["Centro", "Vila Salutaris"],
  "4": ["Centro", "Vila Isabel", "Purys"],
  "5": [
    "Alto", "Várzea", "Agriões", "Tijuca", "Golfe", "Bom Retiro", "Comary", "Albuquerque",
    "Parque do Imbuí", "Fazendinha", "Barra do Imbuí", "Araras", "Pimenteiras", "Quebra Frascos",
  ],
  "6": [
    "Centro", "São Mateus", "Bom Pastor", "Cascatinha", "Alto dos Passos", "Granbery", "Santa Helena",
    "Jardim Glória", "São Pedro", "Aeroporto", "Manoel Honório", "Paineiras",
  ],
  "7": ["Centro", "Cônego", "Olaria", "Braunes", "Mury", "Lumiar", "Vila Nova", "Riograndina", "Amparo", "Prado"],
  "8": ["Centro", "Arcozelo"],
  "9": ["Centro", "Águas Claras"],
  "10": ["Barra da Tijuca", "Copacabana", "Recreio dos Bandeirantes", "Tijuca"],
  "11": ["Icaraí", "Centro"],
  "12": ["Praia do Forte", "Braga"],
  "13": ["Centro", "Parada Modelo"],
};

let seq = 1;
export const NEIGHBORHOODS: Neighborhood[] = Object.entries(neighborhoodsByCity).flatMap(([cityId, names]) =>
  names.map((name) => ({
    id: String(seq++),
    city_id: cityId,
    name,
    slug: slugify(name),
    total_properties: 0,
  })),
);

export const OTHER_NEIGHBORHOOD_ID = "417";

export function cityById(id: string) {
  return CITIES.find((c) => c.id === id);
}
export function neighborhoodById(id: string) {
  return NEIGHBORHOODS.find((b) => b.id === id);
}
