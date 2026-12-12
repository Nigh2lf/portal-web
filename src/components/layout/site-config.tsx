"use client";

import { createContext, useContext } from "react";

/** Configuração do portal que os componentes de cliente precisam (montada no layout raiz). */
export interface SiteConfig {
  /** Chave pública do reCAPTCHA v3; nulo = formulários sem reCAPTCHA. */
  recaptchaSiteKey: string | null;
  /** Measurement ID do GA4; nulo = sem Analytics. */
  ga4Id: string | null;
}

const SiteConfigContext = createContext<SiteConfig>({ recaptchaSiteKey: null, ga4Id: null });

export function SiteConfigProvider({ value, children }: { value: SiteConfig; children: React.ReactNode }) {
  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
