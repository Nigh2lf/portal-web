"use client";

import { useEffect } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  error: Error & { digest?: string };
  retry: () => void;
}

/** Tela de falha inesperada, com nova tentativa sem recarregar o site. Usada pelos `error.tsx`. */
export function ErrorState({ error, retry }: ErrorStateProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center" role="alert">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <TriangleAlert className="size-8" aria-hidden />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-brand">Não foi possível carregar esta página</h1>
      <p className="mt-3 max-w-md text-muted-foreground">Tivemos um problema temporário. Tente novamente em alguns instantes.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={() => retry()}>
          <RotateCw data-icon="inline-start" />
          Tentar novamente
        </Button>
        <Button asChild variant="outline">
          {/* Navegação completa: descarta o estado que falhou. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Página inicial</a>
        </Button>
      </div>
      {error.digest && <p className="mt-6 text-xs text-muted-foreground">Código do erro: {error.digest}</p>}
    </section>
  );
}
