"use server";

import { getRepository } from "@/lib/api";
import type { Neighborhood, PropertyRequest, PropertyRequestPayload, ActionResult } from "@/lib/api/types";
import { getPortal } from "@/lib/tenant/get-portal";
import { zodErrors } from "@/features/contact/lib/form";
import { currencyToNumber } from "@/features/contact/lib/masks";
import { PROPERTY_REQUEST_RESOURCES, propertyRequestSchema, type PropertyRequestForm } from "./schemas";

const RESOURCES = new Set<string>(PROPERTY_REQUEST_RESOURCES.map((r) => r.value));

/** Bairros da cidade escolhida no formulário (select dependente). */
export async function listPropertyRequestNeighborhoods(cityId: string): Promise<Neighborhood[]> {
  if (!cityId) return [];
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.listNeighborhoods({ cityId, portalId: portal.id });
}

/**
 * Encomenda de imóvel (legado: `ImovelEncomenda.php`). Chega ao portal; quem atende
 * escolhe no admin os anunciantes parceiros que recebem (antigo `ImovelEncomenda2.php`).
 */
export async function sendPropertyRequest(data: PropertyRequestForm): Promise<ActionResult> {
  const parsed = propertyRequestSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  const d = parsed.data;

  const minValue = currencyToNumber(d.min_value);
  const maxValue = currencyToNumber(d.max_value);
  if (minValue && maxValue && minValue > maxValue) {
    return { ok: false, errors: { max_value: ["O valor máximo deve ser maior que o mínimo."] } };
  }

  const payload: PropertyRequestPayload = {
    name: d.name,
    email: d.email,
    phone: d.phone,
    goal: d.goal,
    type_id: d.type_id || null,
    city_id: d.city_id || null,
    neighborhood_id: d.neighborhood_id || null,
    min_value: minValue,
    max_value: maxValue,
    in_condo: d.condo === "indiferente" ? null : d.condo === "dentro",
    resource: d.resource && RESOURCES.has(d.resource) ? (d.resource as PropertyRequest["resource"]) : null,
    message: d.message ?? "",
  };

  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  return repo.sendPropertyRequest(portal.id, payload);
}
