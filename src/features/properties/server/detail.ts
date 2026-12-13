import "server-only";

import { cache } from "react";
import { getRepository } from "@/lib/api";
import type { PropertyDetail } from "@/lib/api/repository";

/**
 * Detalhe memoizado por request (metadata + página = uma chamada, uma
 * visualização registrada).
 */
export const loadProperty = cache(
  async (portalId: string, slug: string, preview: boolean, advertiserId?: string): Promise<PropertyDetail | null> => {
    const repo = await getRepository();
    return repo.getProperty(portalId, slug, { preview, advertiserId });
  },
);
