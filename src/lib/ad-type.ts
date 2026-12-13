import type { AdType } from "@/lib/api/types";

export type ApiAdType = "NORMAL" | "FEATURED" | "SUPER_FEATURED";

const FROM_API: Record<ApiAdType, AdType> = { NORMAL: "normal", FEATURED: "destaque", SUPER_FEATURED: "superdestaque" };
const PARA_API: Record<AdType, ApiAdType> = { normal: "NORMAL", destaque: "FEATURED", superdestaque: "SUPER_FEATURED" };

export function adTypeFromApi(value: ApiAdType | null | undefined): AdType {
  return (value && FROM_API[value]) || "normal";
}

export function adTypeToApi(value: AdType): ApiAdType {
  return PARA_API[value];
}

/** Ordem de exibição nas listagens: superdestaque > destaque > normal. */
export const AD_TYPE_RANK: Record<AdType, number> = { normal: 0, destaque: 1, superdestaque: 2 };

export const AD_TYPES: Array<{ value: AdType; label: string }> = [
  { value: "normal", label: "Normal" },
  { value: "destaque", label: "Destaque" },
  { value: "superdestaque", label: "Superdestaque" },
];
