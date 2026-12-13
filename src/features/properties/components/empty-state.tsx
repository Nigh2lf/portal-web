import Link from "next/link";
import { SearchX } from "lucide-react";
import type { SearchFilters, Goal, PopularSearch } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { GOALS, searchLink } from "@/lib/search/filters";

interface Props {
  filters: SearchFilters;
  counters?: Record<Goal, number>;
  suggestions?: PopularSearch[];
  base?: string;
  title?: string;
  description?: string;
}

/** Nenhum resultado: sugere relaxar filtros ou trocar de objetivo. */
export function EmptyState({ filters, counters, suggestions = [], base = "/imoveis", title: title = "Nenhum imóvel encontrado", description }: Props) {
  const alternatives: Array<{ label: string; href: string }> = [];
  if (filters.neighborhoods?.length) alternatives.push({ label: "Buscar em toda a cidade", href: searchLink({ ...filters, neighborhoods: undefined, page: 1 }, base) });
  if (filters.types?.length) alternatives.push({ label: "Todos os tipos de imóvel", href: searchLink({ ...filters, types: undefined, page: 1 }, base) });
  if (filters.min_value || filters.max_value) alternatives.push({ label: "Qualquer faixa de preço", href: searchLink({ ...filters, min_value: undefined, max_value: undefined, page: 1 }, base) });
  if (filters.area_min || filters.area_max) alternatives.push({ label: "Qualquer área", href: searchLink({ ...filters, area_min: undefined, area_max: undefined, page: 1 }, base) });
  if (filters.bedrooms?.length || filters.parking_spaces?.length || filters.condo) {
    alternatives.push({ label: "Sem filtros de quartos, vagas e condomínio", href: searchLink({ ...filters, bedrooms: undefined, parking_spaces: undefined, condo: undefined, page: 1 }, base) });
  }
  if (filters.code) alternatives.push({ label: "Ignorar o código", href: searchLink({ ...filters, code: undefined, page: 1 }, base) });
  for (const o of GOALS) {
    if (o.value !== filters.goal && (counters?.[o.value] ?? 0) > 0) {
      alternatives.push({ label: `Ver imóveis ${o.titleLabel} (${counters![o.value]})`, href: searchLink({ ...filters, goal: o.value, min_value: undefined, max_value: undefined, page: 1 }, base) });
    }
  }

  return (
    <div className="card-elevated flex flex-col items-center gap-5 px-6 py-12 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand">
        <SearchX className="size-8" aria-hidden />
      </span>
      <div className="max-w-md">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{description ?? "Não há imóveis com essa combinação de filtros. Experimente ampliar a busca com uma das sugestões abaixo."}</p>
      </div>
      {alternatives.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {alternatives.map((a) => (
            <Button key={a.href} asChild variant="outline" size="sm">
              <Link href={a.href}>{a.label}</Link>
            </Button>
          ))}
        </div>
      )}
      {suggestions.length > 0 && (
        <div className="w-full max-w-2xl border-t pt-5">
          <p className="mb-3 text-sm font-medium">Buscas mais procuradas</p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.slice(0, 8).map((s) => (
              <Link key={s.href} href={s.href} className="rounded-full bg-muted px-3 py-1.5 text-xs text-foreground/80 transition-colors hover:bg-brand-soft hover:text-brand">
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
