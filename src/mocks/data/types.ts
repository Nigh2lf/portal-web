import type { PropertyType, Amenity } from "@/lib/api/types";
import { slugify } from "@/lib/utils/format";

const typeNames = [
  "Apartamento", "Área", "Casa", "Chácara", "Cobertura", "Fazenda/Sítio", "Flat", "Galpão", "Haras",
  "Hotel", "Imóvel Comercial", "Kitnet/Conjugado", "Loja", "Pousada", "Sala", "Sobrelojas", "Studio",
  "Terreno Comercial", "Terreno Residencial",
];

export const TYPES: PropertyType[] = typeNames.map((name, i) => ({
  id: String(i + 1),
  name,
  slug: slugify(name),
}));

/** Tipos residenciais com quartos; o resto é terreno/comercial. */
export const RESIDENTIAL_TYPES = ["Apartamento", "Casa", "Chácara", "Cobertura", "Fazenda/Sítio", "Flat", "Kitnet/Conjugado", "Studio"];
export const LAND_TYPES = ["Área", "Terreno Comercial", "Terreno Residencial"];

const propertyAmenities = [
  "Área de serviço", "Churrasqueira", "Piscina", "Varanda", "Lareira", "Armários embutidos", "Cozinha planejada",
  "Jardim", "Quintal", "Sauna", "Hidromassagem", "Escritório", "Dependência de empregada", "Aquecimento solar",
  "Mobiliado", "Vista para montanha", "Closet", "Despensa", "Ar-condicionado", "Interfone",
];
const condoAmenities = [
  "Portaria 24h", "Salão de festas", "Playground", "Quadra poliesportiva", "Piscina", "Academia", "Churrasqueira",
  "Área verde", "Elevador", "Segurança", "Lago", "Trilhas", "Gerador", "Bicicletário",
];

export const AMENITIES: Amenity[] = [
  ...propertyAmenities.map((name, i) => ({ id: `i${i + 1}`, name, scope: "imovel" as const })),
  ...condoAmenities.map((name, i) => ({ id: `c${i + 1}`, name, scope: "condominio" as const })),
];

export function typeBySlug(slug: string) {
  return TYPES.find((t) => t.slug === slug);
}
export function typeById(id: string) {
  return TYPES.find((t) => t.id === id);
}
