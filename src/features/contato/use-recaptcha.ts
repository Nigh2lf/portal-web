"use client";

import { useCallback, useEffect, useRef } from "react";
import { useSiteConfig } from "@/components/layout/site-config";

interface GRecaptcha {
  ready(cb: () => void): void;
  execute(siteKey: string, opts: { action: string }): Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: GRecaptcha;
  }
}

/**
 * Ação de cada formulário no `grecaptcha.execute`. A API confere a ação devolvida pelo
 * Google (`public/services/recaptcha.py`), então estes nomes precisam bater com os de lá.
 */
export const RECAPTCHA_ACTIONS = {
  contact: "contato",
  propertyRequest: "encomenda",
  inquiry: "contatar",
  advertiserLead: "anunciar",
  register: "cadastro",
} as const;

/**
 * reCAPTCHA v3 opcional: só carrega o script quando o portal tem chave pública
 * (cadastro do portal ou `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`). `obterToken` devolve
 * `undefined` quando desativado ou em falha, e o server action segue sem o token
 * (a API recusa se `RECAPTCHA_SECRET_KEY` estiver configurada).
 */
export function useRecaptcha() {
  const { recaptchaSiteKey: siteKey } = useSiteConfig();
  const carregado = useRef(false);

  useEffect(() => {
    if (!siteKey || carregado.current) return;
    carregado.current = true;
    if (document.querySelector("script[data-recaptcha]")) return;
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.recaptcha = "1";
    document.head.appendChild(script);
  }, [siteKey]);

  const obterToken = useCallback(
    async (action: string): Promise<string | undefined> => {
      if (!siteKey || typeof window === "undefined" || !window.grecaptcha) return undefined;
      const g = window.grecaptcha;
      return new Promise((resolve) => {
        try {
          g.ready(() => {
            g.execute(siteKey, { action })
              .then(resolve)
              .catch(() => resolve(undefined));
          });
        } catch {
          resolve(undefined);
        }
      });
    },
    [siteKey],
  );

  return { ativo: Boolean(siteKey), obterToken };
}
