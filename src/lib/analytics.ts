declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Formulários que geram lead; o nome vai como parâmetro `form` do evento. */
export type LeadForm = "contato" | "encomenda" | "contatar" | "anunciar";

/**
 * Conversão no GA4 depois de um envio com sucesso (o legado disparava no "Fale com o anunciante").
 * Sem GA4 carregado não faz nada.
 */
export function trackLead(form: LeadForm) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "generate_lead", { form });
}

/** Cadastro de anunciante concluído. */
export function trackSignUp(advertiserType: string) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "sign_up", { method: advertiserType });
}
