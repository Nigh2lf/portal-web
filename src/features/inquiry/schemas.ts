import { z } from "zod";

export const PREFERENCES = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "telefone", label: "Telefone" },
  { value: "email", label: "E-mail" },
] as const;

export const inquirySchema = z.object({
  property_id: z.string().min(1, "Imóvel inválido."),
  name: z.string().trim().min(3, "Informe seu nome.").max(120),
  email: z.email("Informe um e-mail válido.").max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD."),
  message: z.string().trim().min(10, "Escreva uma mensagem com pelo menos 10 caracteres.").max(2000),
  preferences: z.array(z.enum(["whatsapp", "telefone", "email"])).min(1, "Escolha ao menos uma forma de contato."),
  recaptcha_token: z.string().optional(),
});

export type InquiryValues = z.infer<typeof inquirySchema>;

export function defaultMessage(code: string, title: string, portalName: string) {
  return `Olá, vi o imóvel ${code} (${title}) no ${portalName} e gostaria de mais informações.`;
}
