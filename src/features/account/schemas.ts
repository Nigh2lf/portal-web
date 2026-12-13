import { z } from "zod";
import { onlyDigits } from "@/features/contact/lib/masks";

// --------------------------------------------------------------- CPF / CNPJ

export function validateCPF(value: string) {
  const d = onlyDigits(value);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const calc = (size: number) => {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(d[i]) * (size + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return calc(9) === Number(d[9]) && calc(10) === Number(d[10]);
}

export function validateCNPJ(value: string) {
  const d = onlyDigits(value);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const calc = (size: number) => {
    let sum = 0;
    let pos = size - 7;
    for (let i = size; i >= 1; i--) {
      sum += Number(d[size - i]) * pos--;
      if (pos < 2) pos = 9;
    }
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return calc(12) === Number(d[12]) && calc(13) === Number(d[13]);
}

// ------------------------------------------------------------------- login

export const loginSchema = z.object({
  email: z.email("Informe um e-mail válido"),
  password: z.string().min(1, "Informe a senha"),
  next: z.string().optional(),
});

export type LoginForm = z.infer<typeof loginSchema>;

// ---------------------------------------------------------- recuperar senha

export const recoverPasswordSchema = z.object({
  email: z.email("Informe um e-mail válido"),
});

export type RecoverPasswordForm = z.infer<typeof recoverPasswordSchema>;

// ---------------------------------------------------------------- cadastro

export const ADVERTISER_TYPES = [
  {
    value: "proprietario",
    title: "Proprietário",
    description: "Quero anunciar o meu próprio imóvel. Plano grátis.",
    document: "CPF",
  },
  {
    value: "corretor",
    title: "Corretor",
    description: "Sou corretor autônomo com CRECI e tenho vários imóveis.",
    document: "CPF",
  },
  {
    value: "imobiliaria",
    title: "Imobiliária",
    description: "Represento uma empresa e quero divulgar a carteira completa.",
    document: "CNPJ",
  },
] as const;

const phone = z.string().refine((v) => onlyDigits(v).length >= 10, "Informe um telefone com DDD");

export const signupSchema = z
  .object({
    type: z.enum(["proprietario", "corretor", "imobiliaria"], { error: "Escolha o seu perfil" }),
    plan_id: z.string().min(1, "Selecione um plano"),
    name: z.string().trim().min(3, "Informe o nome completo ou razão social"),
    document: z.string().min(1, "Informe o documento"),
    email: z.email("Informe um e-mail válido"),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirm_password: z.string().min(1, "Confirme a senha"),
    phone,
    phone2: z.string().optional(),
    contact: z.string().optional(),
    site: z.string().optional(),
    address: z.string().optional(),
    creci: z.string().optional(),
    coupon: z.string().optional(),
    accepted_terms: z.boolean().refine((v) => v, "Você precisa aceitar os Termos de Uso"),
    recaptcha_token: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.type === "imobiliaria") {
      if (!validateCNPJ(d.document)) ctx.addIssue({ code: "custom", path: ["document"], message: "CNPJ inválido" });
    } else if (!validateCPF(d.document)) {
      ctx.addIssue({ code: "custom", path: ["document"], message: "CPF inválido" });
    }
    if (d.password !== d.confirm_password) {
      ctx.addIssue({ code: "custom", path: ["confirm_password"], message: "As senhas não são iguais" });
    }
    if (d.phone2 && onlyDigits(d.phone2).length > 0 && onlyDigits(d.phone2).length < 10) {
      ctx.addIssue({ code: "custom", path: ["phone2"], message: "Telefone incompleto" });
    }
    if (d.type !== "proprietario" && !d.creci?.trim()) {
      ctx.addIssue({ code: "custom", path: ["creci"], message: "Informe o CRECI" });
    }
  });

export type SignupForm = z.infer<typeof signupSchema>;

/** Campos de cada etapa do wizard, para validação parcial. */
export const STEP_FIELDS: Record<1 | 2 | 3, Array<keyof SignupForm>> = {
  1: ["type"],
  2: ["plan_id"],
  3: ["name", "document", "email", "password", "confirm_password", "phone", "phone2", "contact", "site", "address", "creci", "coupon", "accepted_terms"],
};

export const signupInitialValues: SignupForm = {
  type: "proprietario",
  plan_id: "",
  name: "",
  document: "",
  email: "",
  password: "",
  confirm_password: "",
  phone: "",
  phone2: "",
  contact: "",
  site: "",
  address: "",
  creci: "",
  coupon: "",
  accepted_terms: false,
};

export const resetPasswordSchema = z
  .object({
    email: z.email("Informe um e-mail válido"),
    hash: z.string().min(1, "Link inválido"),
    password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "As senhas não conferem" });

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
