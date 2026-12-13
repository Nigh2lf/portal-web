"use server";

import { getRepository } from "@/lib/api";
import type { ActionResult } from "@/lib/api/types";
import { getPortal } from "@/lib/tenant/get-portal";
import { zodErrors } from "@/features/contact/lib/form";
import { leadSiteSchema, type LeadSiteForm } from "./schemas";

/** Lead B2B da landing "Anunciar" (tabela `LeadSite` do legado). */
export async function sendLeadSite(data: LeadSiteForm): Promise<ActionResult> {
  const parsed = leadSiteSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.sendLeadSite(portal.id, { ...parsed.data, message: parsed.data.message || undefined });
}
