import type { Goal } from "@/lib/api/types";
import { GOALS } from "@/lib/search/filters";
import { formatCurrency } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

export interface Prices {
  sale_price: number | null;
  rent_price: number | null;
  seasonal_price: number | null;
}

export function priceByGoal(p: Prices, goal: Goal) {
  return goal === "comprar" ? p.sale_price : goal === "alugar" ? p.rent_price : p.seasonal_price;
}

/** Objetivo a exibir: o preferido se o imóvel tem preço para ele; senão o primeiro disponível. */
export function shownGoal(p: Prices, preferred?: Goal): Goal {
  if (preferred && priceByGoal(p, preferred)) return preferred;
  return p.sale_price ? "comprar" : p.rent_price ? "alugar" : "temporada";
}

export function availableGoals(p: Prices): Goal[] {
  return GOALS.map((o) => o.value).filter((o) => priceByGoal(p, o));
}

export const PRICE_SUFFIX: Record<Goal, string> = { comprar: "", alugar: "/mês", temporada: "/diária" };

interface Props {
  prices: Prices;
  goal?: Goal;
  size?: "sm" | "md" | "lg";
  /** Mostra "Venda" / "Aluguel" antes do valor. */
  withLabel?: boolean;
  className?: string;
}

export function PropertyPrice({ prices, goal, size = "md", withLabel, className }: Props) {
  const obj = shownGoal(prices, goal);
  const value = priceByGoal(prices, obj);
  const label = GOALS.find((o) => o.value === obj)?.shortLabel;
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-1.5", className)}>
      {withLabel && <span className="text-xs font-medium uppercase tracking-wide opacity-80">{label}</span>}
      <span className={cn("font-heading font-bold tabular-nums", size === "sm" && "text-base", size === "md" && "text-lg", size === "lg" && "text-3xl")}>
        {formatCurrency(value)}
      </span>
      {value && PRICE_SUFFIX[obj] && <span className="text-xs font-medium opacity-80">{PRICE_SUFFIX[obj]}</span>}
    </span>
  );
}
