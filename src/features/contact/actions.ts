"use server";

import { getRepository } from "@/lib/api";
import type { ActionResult } from "@/lib/api/types";
import { getPortal } from "@/lib/tenant/get-portal";
import { zodErrors } from "./lib/form";
import { contactSchema, type ContactForm } from "./schemas";

/** Formulário "Contato" (paridade com `Contato.php`, modo ContatoTipo=Contato). */
export async function sendContact(data: ContactForm): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.sendContact(portal.id, parsed.data);
}
