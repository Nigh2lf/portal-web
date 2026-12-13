import Link from "next/link";
import type { SearchFilters, Goal } from "@/lib/api/types";
import { GOALS, searchLink } from "@/lib/search/filters";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  filters: SearchFilters;
  counters: Record<Goal, number>;
  base?: string;
  className?: string;
}

/**
 * Abas Comprar / Alugar / Temporada com contadores. São links: a URL é a
 * única fonte de verdade. Trocar de aba zera página e faixa de preço (escalas diferentes).
 */
export function GoalTabs({ filters, counters, base = "/imoveis", className }: Props) {
  return (
    <nav aria-label="Objetivo" className={cn("inline-flex w-full gap-1 rounded-xl bg-muted p-1 sm:w-auto", className)}>
      {GOALS.map((o) => {
        const active = filters.goal === o.value;
        const total = counters[o.value] ?? 0;
        return (
          <Link
            key={o.value}
            href={searchLink({ ...filters, goal: o.value, page: 1, min_value: undefined, max_value: undefined }, base)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:flex-none sm:px-4",
              active ? "bg-card text-brand shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
            <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] tabular-nums", active ? "bg-brand-soft text-brand" : "bg-background/70 text-muted-foreground")}>
              {formatNumber(total)}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
