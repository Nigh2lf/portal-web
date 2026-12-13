"use server";

import { getRepository } from "@/lib/api";
import type { ActionResult } from "@/lib/api/types";
import { getPortal } from "@/lib/tenant/get-portal";
import { inquirySchema, type InquiryValues } from "./schemas";

/** "Fale com o anunciante" (substitui `Contactar.php`). Mesmo schema do formulário. */
export async function sendInquiry(values: InquiryValues): Promise<ActionResult> {
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      (errors[key] ??= []).push(issue.message);
    }
    return { ok: false, message: "Verifique os campos destacados.", errors };
  }
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.sendInquiry(portal.id, parsed.data);
}
