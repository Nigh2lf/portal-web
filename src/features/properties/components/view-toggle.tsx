"use client";

import { LayoutGrid, Rows3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PropertiesView } from "../view-config";
import { useView } from "./view-area";

const OPTIONS: Array<{ value: PropertiesView; label: string; Icon: typeof LayoutGrid }> = [
  { value: "grade", label: "Ver em grade", Icon: LayoutGrid },
  { value: "lista", label: "Ver um por linha", Icon: Rows3 },
];

/** Alterna grade / um por linha. Some no celular, onde a lista já é sempre um por linha. */
export function ViewToggle() {
  const { view, changeView } = useView();
  return (
    <div
      className="bg-card hidden rounded-lg border p-0.5 sm:inline-flex"
      role="group"
      aria-label="Modo de exibição"
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={view === value}
          onClick={() => changeView(value)}
          className={cn(
            "flex size-8 items-center justify-center rounded-md transition-colors",
            view === value
              ? "bg-brand text-brand-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
