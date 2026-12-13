"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRepository } from "@/lib/api";
import type { SignupPayload, ActionResult } from "@/lib/api/types";
import { startSession } from "@/lib/auth/session";
import { getPortal } from "@/lib/tenant/get-portal";
import { zodErrors } from "@/features/contact/lib/form";
import { onlyDigits } from "@/features/contact/lib/masks";
import { signupSchema, loginSchema, recoverPasswordSchema, resetPasswordSchema, type SignupForm, type ResetPasswordForm } from "./schemas";

/** Só aceita caminhos internos como destino pós-login (evita open redirect). */
function safeDestination(next: string | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/painel";
  return next;
}

/** Login do anunciante (`Anunciar.php`, Tipo=Login). Usado com `useActionState`. */
export async function signIn(_prev: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };

  const repo = await getRepository();
  const r = await repo.login(parsed.data.email, parsed.data.password);
  if (!r.ok || !r.data) return { ok: false, message: r.message ?? "E-mail ou senha inválidos." };

  await startSession(r.data);
  redirect(safeDestination(parsed.data.next));
}

/** Cadastro de anunciante (`Cadastro.php`). Em sucesso inicia a sessão e redireciona ao painel. */
export async function signUp(data: SignupForm): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const d = parsed.data;

  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);

  const plans = await repo.listPlans();
  const plan = plans.find((p) => p.id === d.plan_id);
  if (!plan) return { ok: false, errors: { plan_id: ["Plano inválido."] } };
  if (d.type === "proprietario" && !plan.owner_only) return { ok: false, errors: { plan_id: ["Proprietários usam o plano gratuito."] } };
  if (d.type !== "proprietario" && plan.owner_only) return { ok: false, errors: { plan_id: ["Este plano é exclusivo para proprietários."] } };

  const owner = d.type === "proprietario";
  const clear = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  const payload: SignupPayload = {
    type: d.type,
    plan_id: plan.id,
    name: d.name,
    document: onlyDigits(d.document),
    email: d.email.toLowerCase(),
    password: d.password,
    phone: d.phone,
    phone2: clear(d.phone2),
    contact: owner ? undefined : clear(d.contact),
    site: owner ? undefined : clear(d.site),
    address: owner ? undefined : clear(d.address),
    creci: owner ? undefined : clear(d.creci),
    coupon: owner ? undefined : clear(d.coupon),
    accepted_terms: d.accepted_terms,
    recaptcha_token: d.recaptcha_token,
  };

  const r = await repo.signUp(portal.id, payload);
  if (!r.ok || !r.data) return { ok: false, message: r.message, errors: r.errors };

  await startSession(r.data);
  redirect(`/painel?bemvindo=1${plan.monthly_price ? "&ativacao=pendente" : ""}`);
}

/** `RecuperarSenha.php`: pede o link de redefinição. */
export async function recoverPassword(data: { email: string }): Promise<ActionResult> {
  const parsed = recoverPasswordSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const repo = await getRepository();
  return repo.recoverPassword(parsed.data.email, await currentSiteUrl());
}

/**
 * Endereço do site em que o visitante está (ex.: `https://petropolisimoveis.com.br`), para o
 * link do e-mail de redefinição voltar ao mesmo portal. A API só aceita domínios de portais.
 */
async function currentSiteUrl(): Promise<string | undefined> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim();
  if (!host) return undefined;
  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const proto = (h.get("x-forwarded-proto") ?? (local ? "http" : "https")).split(",")[0].trim();
  return `${proto}://${host}`;
}

/** Página do link enviado por e-mail: grava a nova senha a partir de `email` + `hash`. */
export async function resetPassword(data: ResetPasswordForm): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const repo = await getRepository();
  return repo.resetPassword(parsed.data.email.toLowerCase(), parsed.data.hash, parsed.data.password);
}
