"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { VIEW_COOKIE, VIEW_COOKIE_MAX_AGE, type PropertiesView } from "../view-config";

const ViewContext = createContext<{ view: PropertiesView; changeView: (v: PropertiesView) => void } | null>(null);

/**
 * Área da busca que alterna grade / um por linha só no navegador: marca `data-visao`
 * no contêiner e a lista e os cards trocam de layout por CSS, sem buscar nada de novo.
 * O cookie guarda a escolha para a próxima página já vir no formato certo.
 */
export function ViewArea({
  initial,
  className,
  children,
}: {
  initial: PropertiesView;
  className?: string;
  children: React.ReactNode;
}) {
  const [view, setView] = useState(initial);
  const changeView = (v: PropertiesView) => {
    setView(v);
    document.cookie = `${VIEW_COOKIE}=${v}; path=/; max-age=${VIEW_COOKIE_MAX_AGE}; samesite=lax`;
  };
  return (
    <ViewContext.Provider value={{ view, changeView }}>
      <div data-visao={view} className={cn("group/visao", className)}>
        {children}
      </div>
    </ViewContext.Provider>
  );
}

export function useView() {
  const ctx = useContext(ViewContext);
  if (!ctx) throw new Error("useVisao precisa estar dentro de <VisaoArea>.");
  return ctx;
}
