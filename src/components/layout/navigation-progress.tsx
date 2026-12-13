"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Barra de progresso no topo da página durante qualquer navegação.
 *
 * O `loading.tsx` do App Router só aparece ao entrar numa rota nova; quando só a
 * query string muda (abas, ordenação, paginação, filtros) a tela antiga fica
 * parada até a API responder. Esta barra começa no clique em qualquer link
 * interno (ou em `startNavigation()`, para quem usa `router.push`) e termina
 * quando o pathname ou os parâmetros da URL mudam.
 */

const MAX_TIME_MS = 30_000;

let active = false;
const listeners = new Set<() => void>();

function notify() {
  for (const f of listeners) f();
}

/** Liga a barra. Idempotente; termina sozinha quando a URL muda. */
export function startNavigation() {
  if (active) return;
  active = true;
  notify();
}

/** Desliga a barra (chamado automaticamente na troca de URL). */
export function finishNavigation() {
  if (!active) return;
  active = false;
  notify();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
const snapshot = () => active;
const serverSnapshot = () => false;

/** Clique que o Next vai tratar como navegação interna (sem nova aba, sem âncora). */
function clickNavigatesInternally(e: MouseEvent): boolean {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const target = e.target as Element | null;
  const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download")) return false;
  let url: URL;
  try {
    url = new URL(a.href, window.location.href);
  } catch {
    return false;
  }
  if (url.origin !== window.location.origin) return false;
  // Mesma página (só âncora `#`): nada a carregar.
  if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
  return true;
}

export function NavigationProgress() {
  const navigating = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const bar = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Começa no clique em links internos e no botão voltar/avançar do navegador.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (clickNavigatesInternally(e)) startNavigation();
    };
    const onBack = () => startNavigation();
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onBack);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onBack);
    };
  }, []);

  // Termina quando a URL muda (a página nova chegou).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    finishNavigation();
  }, [pathname, searchParams]);

  // Animação direto no DOM: cresce até ~85% enquanto espera; fecha em 100% e some.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const timers: number[] = [];
    const after = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));

    if (navigating) {
      document.body.setAttribute("data-navegando", "");
      el.style.transition = "none";
      el.style.opacity = "1";
      el.style.width = "0%";
      el.setAttribute("aria-hidden", "false");
      after(20, () => {
        el.style.transition = "width 8s cubic-bezier(0.1, 0.7, 0.3, 1)";
        el.style.width = "85%";
      });
      // Segurança: navegação cancelada, erro ou URL igual à atual.
      after(MAX_TIME_MS, finishNavigation);
    } else {
      document.body.removeAttribute("data-navegando");
      if (el.style.opacity === "1") {
        el.style.transition = "width 180ms ease-out, opacity 300ms ease 150ms";
        el.style.width = "100%";
        el.style.opacity = "0";
        after(500, () => {
          el.style.transition = "none";
          el.style.width = "0%";
          el.setAttribute("aria-hidden", "true");
        });
      }
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [navigating]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]">
      <div
        ref={bar}
        role="progressbar"
        aria-label="Carregando página"
        aria-hidden="true"
        className="h-full bg-cta shadow-[0_0_8px_var(--cta)]"
        style={{ width: "0%", opacity: 0 }}
      />
    </div>
  );
}
