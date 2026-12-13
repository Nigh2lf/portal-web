"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getRepository } from "@/lib/api";
import type { Neighborhood, ActionResult } from "@/lib/api/types";
import { getSession } from "@/lib/auth/session";
import { formParaPayload, propertySchema, propertyPayload, profileSchema, passwordSchema, type PropertyFormValues, type ProfileFormValues, type PasswordFormValues } from "./schemas";

const NOT_AUTHENTICATED: ActionResult<never> = { ok: false, message: "Sua sessão expirou. Entre novamente." };

function zodErrors(issues: Array<{ path: PropertyKey[]; message: string }>): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "_");
    (errors[key] ??= []).push(i.message);
  }
  return errors;
}

function revalidatePanel(propertyId?: string) {
  revalidatePath("/painel");
  revalidatePath("/painel/imoveis");
  if (propertyId) {
    revalidatePath(`/painel/imoveis/${propertyId}/editar`);
    revalidatePath(`/painel/imoveis/${propertyId}/fotos`);
  }
}

function clear(v: string | undefined) {
  const t = v?.trim();
  return t ? t : null;
}

// ---------------------------------------------------------------- perfil
export async function updateProfileAction(values: ProfileFormValues): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Verifique os campos destacados.", errors: zodErrors(parsed.error.issues) };
  const v = parsed.data;
  const repo = await getRepository();
  const owner = session.type === "proprietario";
  const current = await repo.getAdvertiser(session.advertiser_id);
  const r = await repo.updateProfile(session.advertiser_id, {
    name: v.name,
    email: v.email,
    phone: v.phone,
    phone2: clear(v.phone2),
    whatsapp: clear(v.whatsapp),
    // Proprietário não edita estes campos: preserva o que já existe.
    contact: owner ? (current?.contact ?? null) : clear(v.contact),
    site: owner ? (current?.site ?? null) : clear(v.site),
    address: owner ? (current?.address ?? null) : clear(v.address),
    creci: owner ? (current?.creci ?? null) : clear(v.creci),
  });
  if (r.ok) {
    revalidatePath("/painel/perfil");
    revalidatePath("/painel", "layout");
  }
  return { ok: r.ok, message: r.message, errors: r.errors };
}

// ---------------------------------------------------------------- senha
export async function changePasswordAction(values: PasswordFormValues): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const parsed = passwordSchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Verifique os campos destacados.", errors: zodErrors(parsed.error.issues) };
  const repo = await getRepository();
  return repo.changePassword(session.advertiser_id, parsed.data.current_password, parsed.data.new_password);
}

// ---------------------------------------------------------------- catálogos
export async function listPanelNeighborhoods(cityId: string): Promise<Neighborhood[]> {
  const session = await getSession();
  if (!session || !cityId) return [];
  const repo = await getRepository();
  return repo.listNeighborhoods({ cityId });
}

// ---------------------------------------------------------------- imóveis
export async function createPropertyAction(values: PropertyFormValues): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const parsed = propertySchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Verifique os campos destacados.", errors: zodErrors(parsed.error.issues) };
  const repo = await getRepository();
  const r = await repo.createProperty(session.advertiser_id, formParaPayload(parsed.data));
  if (!r.ok || !r.data) return { ok: false, message: r.message, errors: r.errors };
  revalidatePanel(r.data.id);
  redirect(`/painel/imoveis/${r.data.id}/fotos?novo=1`);
}

export async function updatePropertyAction(propertyId: string, values: PropertyFormValues): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const parsed = propertySchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Verifique os campos destacados.", errors: zodErrors(parsed.error.issues) };
  const repo = await getRepository();
  const r = await repo.updateProperty(session.advertiser_id, propertyId, formParaPayload(parsed.data));
  if (!r.ok || !r.data) return { ok: false, message: r.message, errors: r.errors };
  revalidatePanel(propertyId);
  return { ok: true, message: r.message ?? "Imóvel atualizado.", data: { id: r.data.id } };
}

/** Ativa/desativa mantendo os demais dados do imóvel. */
export async function toggleActiveAction(propertyId: string): Promise<ActionResult<{ active: boolean }>> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const repo = await getRepository();
  const current = await repo.getMyProperty(session.advertiser_id, propertyId);
  if (!current) return { ok: false, message: "Imóvel não encontrado." };
  const payload = propertyPayload(current);
  payload.active = !current.active;
  // Imóvel inativo não ocupa cota de destaque.
  if (!payload.active) payload.ad_type = "normal";
  const r = await repo.updateProperty(session.advertiser_id, propertyId, payload);
  if (!r.ok) {
    const reason = r.errors ? Object.values(r.errors).flat().join(" ") : r.message;
    return { ok: false, message: reason || "Não foi possível alterar o status." };
  }
  revalidatePanel(propertyId);
  return { ok: true, message: payload.active ? "Imóvel ativado." : "Imóvel desativado.", data: { active: payload.active } };
}

export async function deletePropertyAction(propertyId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const repo = await getRepository();
  const r = await repo.deleteProperty(session.advertiser_id, propertyId);
  if (r.ok) revalidatePanel(propertyId);
  return r;
}

// ---------------------------------------------------------------- fotos
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export async function addPhotosAction(propertyId: string, urls: string[]): Promise<ActionResult<{ total: number }>> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  if (!Array.isArray(urls) || urls.length === 0) return { ok: false, message: "Selecione ao menos uma imagem." };
  for (const u of urls) {
    if (typeof u !== "string" || !/^data:image\/(jpeg|jpg|png|gif|webp);base64,/i.test(u)) return { ok: false, message: "Formato de imagem não suportado. Use JPG, PNG, GIF ou WebP." };
    // base64 ~ 4/3 do tamanho real
    if (u.length * 0.75 > MAX_PHOTO_BYTES) return { ok: false, message: "Cada foto deve ter no máximo 5 MB." };
  }
  const repo = await getRepository();
  const r = await repo.addPhotos(session.advertiser_id, propertyId, urls);
  if (!r.ok || !r.data) return { ok: false, message: r.message, errors: r.errors };
  revalidatePanel(propertyId);
  return { ok: true, message: `${urls.length === 1 ? "1 foto adicionada" : `${urls.length} fotos adicionadas`}.`, data: { total: r.data.photos.length } };
}

export async function removePhotoAction(propertyId: string, photoId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const repo = await getRepository();
  const r = await repo.removePhoto(session.advertiser_id, propertyId, photoId);
  if (r.ok) revalidatePanel(propertyId);
  return { ok: r.ok, message: r.ok ? "Foto removida." : r.message };
}

export async function removeAllPhotosAction(propertyId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const repo = await getRepository();
  const r = await repo.removeAllPhotos(session.advertiser_id, propertyId);
  if (r.ok) revalidatePanel(propertyId);
  return { ok: r.ok, message: r.ok ? "Todas as fotos foram removidas." : r.message };
}

export async function setMainPhotoAction(propertyId: string, photoId: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  const repo = await getRepository();
  const r = await repo.setMainPhoto(session.advertiser_id, propertyId, photoId);
  if (r.ok) revalidatePanel(propertyId);
  return { ok: r.ok, message: r.ok ? "Foto principal definida." : r.message };
}

export async function reorderPhotosAction(propertyId: string, photoIds: string[]): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_AUTHENTICATED;
  if (!Array.isArray(photoIds) || photoIds.some((id) => typeof id !== "string")) return { ok: false, message: "Ordem inválida." };
  const repo = await getRepository();
  const r = await repo.reorderPhotos(session.advertiser_id, propertyId, photoIds);
  if (r.ok) revalidatePanel(propertyId);
  return { ok: r.ok, message: r.ok ? "Ordem atualizada." : r.message };
}
