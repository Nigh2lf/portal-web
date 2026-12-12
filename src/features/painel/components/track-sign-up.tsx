"use client";

import { useEffect } from "react";
import { trackSignUp } from "@/lib/analytics";

/**
 * Evento `sign_up` do GA4 na chegada ao painel depois do cadastro (`?bemvindo=1`).
 * O cadastro termina num redirect do server action, então o evento sai daqui.
 */
export function TrackSignUp({ advertiserType }: { advertiserType: string }) {
  useEffect(() => {
    // O gtag carrega depois da hidratação; um atraso curto evita perder o evento.
    const timer = window.setTimeout(() => trackSignUp(advertiserType), 1500);
    return () => window.clearTimeout(timer);
  }, [advertiserType]);
  return null;
}
