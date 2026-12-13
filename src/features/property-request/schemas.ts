import { z } from "zod";

export const PROPERTY_REQUEST_GOALS = [
  { value: "comprar", label: "Comprar" },
  { value: "alugar", label: "Alugar" },
  { value: "temporada", label: "Temporada" },
] as const;

export const PROPERTY_REQUEST_RESOURCES = [
  { value: "financiamento", label: "Financiamento bancário" },
  { value: "a_vista", label: "À vista" },
  { value: "fgts", label: "FGTS" },
  { value: "permuta", label: "Permuta" },
] as const;

export const CONDO_OPTIONS = [
  { value: "indiferente", label: "Indiferente" },
  { value: "dentro", label: "Dentro de condomínio" },
  { value: "fora", label: "Fora de condomínio" },
] as const;

const phone = z.string().refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD");

export const propertyRequestSchema = z.object({
  name: z.string().trim().min(3, "Informe seu nome"),
  email: z.email("Informe um e-mail válido"),
  phone,
  goal: z.enum(["comprar", "alugar", "temporada"], { error: "Selecione o objetivo" }),
  type_id: z.string().optional(),
  city_id: z.string().optional(),
  neighborhood_id: z.string().optional(),
  min_value: z.string().optional(),
  max_value: z.string().optional(),
  condo: z.enum(["indiferente", "dentro", "fora"]),
  resource: z.string().optional(),
  message: z.string().trim().max(2000, "Mensagem muito longa").optional(),
  recaptcha_token: z.string().optional(),
});

export type PropertyRequestForm = z.infer<typeof propertyRequestSchema>;

export const propertyRequestInitialValues: PropertyRequestForm = {
  name: "",
  email: "",
  phone: "",
  goal: "comprar",
  type_id: "",
  city_id: "",
  neighborhood_id: "",
  min_value: "",
  max_value: "",
  condo: "indiferente",
  resource: "",
  message: "",
};
