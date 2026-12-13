import { z } from "zod";
import type { Property, PropertyPayload, PropertyFee, Amenity } from "@/lib/api/types";

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`);
const optional = (max: number) => text(max).optional().or(z.literal(""));
const phone = z
  .string()
  .trim()
  .refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD.");

// ---------------------------------------------------------------- perfil
export const profileSchema = z.object({
  name: text(120).min(3, "Informe o nome para exibição."),
  email: z.email("Informe um e-mail válido."),
  phone,
  phone2: optional(20),
  whatsapp: optional(20),
  contact: optional(120),
  site: optional(200),
  address: optional(250),
  creci: optional(30),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;

// ---------------------------------------------------------------- senha
export const passwordSchema = z
  .object({
    current_password: z.string().min(1, "Informe a senha atual."),
    new_password: z.string().min(6, "A nova senha deve ter ao menos 6 caracteres.").max(72, "Senha muito longa."),
    confirm: z.string().min(1, "Confirme a nova senha."),
  })
  .refine((v) => v.new_password === v.confirm, { path: ["confirm"], message: "As senhas não são iguais." });
export type PasswordFormValues = z.infer<typeof passwordSchema>;

// ---------------------------------------------------------------- imóvel
const integer = (max: number) => z.number().int("Use um número inteiro.").min(0, "Não pode ser negativo.").max(max, `Máximo ${max}.`);
const optionalValue = z.number().min(0, "Não pode ser negativo.").nullable();
const frequency = z.enum(["anual", "mensal"]);
export const DESCRIPTION_MAX = 4000;

export const propertySchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(1, "Informe o código do imóvel.")
      .max(12, "O código tem no máximo 12 caracteres.")
      .regex(/^[A-Za-z0-9._-]+$/, "Use apenas letras, números, ponto, hífen ou sublinhado."),
    active: z.boolean(),
    ad_type: z.enum(["normal", "destaque", "superdestaque"]),
    in_condo: z.boolean(),
    type_id: z.string().min(1, "Selecione o tipo do imóvel."),
    city_id: z.string().min(1, "Selecione a cidade."),
    neighborhood_id: z.string().min(1, "Selecione o bairro."),
    bedrooms: integer(50),
    suites: integer(50),
    bathrooms: integer(50),
    parking_spaces: integer(100),
    built_area: optionalValue,
    area_total: optionalValue,
    sale_price: optionalValue,
    rent_price: optionalValue,
    seasonal_price: optionalValue,
    iptu_value: optionalValue,
    iptu_period: frequency,
    condo_value: optionalValue,
    condo_period: frequency,
    description: z.string().trim().min(20, "Descreva o imóvel com ao menos 20 caracteres.").max(DESCRIPTION_MAX, `Máximo de ${DESCRIPTION_MAX} caracteres.`),
    amenities: z.array(z.string()),
    condo_amenities: z.array(z.string()),
  })
  .refine((v) => (v.sale_price ?? 0) > 0 || (v.rent_price ?? 0) > 0 || (v.seasonal_price ?? 0) > 0, {
    path: ["sale_price"],
    message: "Coloque preço em pelo menos uma forma de negociação (venda, locação ou temporada).",
  })
  .refine((v) => v.suites <= v.bedrooms, { path: ["suites"], message: "Suítes não podem exceder o número de quartos." });

export type PropertyFormValues = z.infer<typeof propertySchema>;

export const PROPERTY_INITIAL_VALUES: PropertyFormValues = {
  code: "",
  active: true,
  ad_type: "normal",
  in_condo: false,
  type_id: "",
  city_id: "",
  neighborhood_id: "",
  bedrooms: 0,
  suites: 0,
  bathrooms: 0,
  parking_spaces: 0,
  built_area: null,
  area_total: null,
  sale_price: null,
  rent_price: null,
  seasonal_price: null,
  iptu_value: null,
  iptu_period: "anual",
  condo_value: null,
  condo_period: "mensal",
  description: "",
  amenities: [],
  condo_amenities: [],
};

const IPTU_FEE = "IPTU";
const CONDO_FEE = "Condomínio";

function period(note: string | null): "anual" | "mensal" | null {
  if (!note) return null;
  const o = note.toLowerCase();
  if (o.startsWith("anu")) return "anual";
  if (o.startsWith("men")) return "mensal";
  return null;
}

/** Os checkboxes de infraestrutura guardam ids; o imóvel traz nomes. Com o catálogo, converte nomes em ids. */
function amenityIds(values: string[], catalog: Amenity[] | undefined) {
  if (!catalog?.length) return [...values];
  const byName = new Map(catalog.map((c) => [c.name.trim().toLowerCase(), c.id]));
  const ids = new Set(catalog.map((c) => c.id));
  return values.map((v) => (ids.has(v) ? v : byName.get(v.trim().toLowerCase()))).filter((v): v is string => Boolean(v));
}

/** Converte um imóvel existente nos valores do formulário. */
export function propertyToForm(i: Property, amenities?: Amenity[]): PropertyFormValues {
  const iptu = i.fees.find((t) => t.description.toLowerCase() === IPTU_FEE.toLowerCase());
  const condo = i.fees.find((t) => t.description.toLowerCase().startsWith("condom"));
  return {
    code: i.code,
    active: i.active,
    ad_type: i.ad_type,
    in_condo: i.in_condo,
    type_id: i.type_id,
    city_id: i.city_id,
    neighborhood_id: i.neighborhood_id,
    bedrooms: i.bedrooms,
    suites: i.suites,
    bathrooms: i.bathrooms,
    parking_spaces: i.parking_spaces,
    built_area: i.built_area,
    area_total: i.area_total,
    sale_price: i.sale_price,
    rent_price: i.rent_price,
    seasonal_price: i.seasonal_price,
    iptu_value: iptu?.value ?? null,
    iptu_period: period(iptu?.note ?? null) ?? "anual",
    condo_value: condo?.value ?? null,
    condo_period: period(condo?.note ?? null) ?? "mensal",
    description: i.description,
    amenities: amenityIds(i.amenities, amenities),
    condo_amenities: amenityIds(i.condo_amenities, amenities),
  };
}

/** Converte os valores validados do formulário no payload da API. */
export function formParaPayload(v: PropertyFormValues): PropertyPayload {
  const fees: PropertyFee[] = [];
  if (v.iptu_value && v.iptu_value > 0) fees.push({ description: IPTU_FEE, value: v.iptu_value, note: v.iptu_period });
  if (v.condo_value && v.condo_value > 0) fees.push({ description: CONDO_FEE, value: v.condo_value, note: v.condo_period });
  const zeroToNull = (n: number | null) => (n && n > 0 ? n : null);
  return {
    code: v.code.trim(),
    active: v.active,
    ad_type: v.ad_type,
    type_id: v.type_id,
    city_id: v.city_id,
    neighborhood_id: v.neighborhood_id,
    in_condo: v.in_condo,
    bedrooms: v.bedrooms,
    suites: v.suites,
    bathrooms: v.bathrooms,
    parking_spaces: v.parking_spaces,
    built_area: zeroToNull(v.built_area),
    area_total: zeroToNull(v.area_total),
    sale_price: zeroToNull(v.sale_price),
    rent_price: zeroToNull(v.rent_price),
    seasonal_price: zeroToNull(v.seasonal_price),
    fees,
    description: v.description.trim(),
    amenities: v.amenities,
    condo_amenities: v.in_condo ? v.condo_amenities : [],
  };
}

/** Payload equivalente ao estado atual de um imóvel (para ativar/desativar sem reenviar o formulário). */
export function propertyPayload(i: Property): PropertyPayload {
  return {
    code: i.code,
    active: i.active,
    ad_type: i.ad_type,
    type_id: i.type_id,
    city_id: i.city_id,
    neighborhood_id: i.neighborhood_id,
    in_condo: i.in_condo,
    bedrooms: i.bedrooms,
    suites: i.suites,
    bathrooms: i.bathrooms,
    parking_spaces: i.parking_spaces,
    built_area: i.built_area,
    area_total: i.area_total,
    sale_price: i.sale_price,
    rent_price: i.rent_price,
    seasonal_price: i.seasonal_price,
    fees: i.fees.map((t) => ({ ...t })),
    description: i.description,
    amenities: [...i.amenities],
    condo_amenities: [...i.condo_amenities],
  };
}
