"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eraser, Hash, LoaderCircle, Search, SlidersHorizontal } from "lucide-react";
import type { Neighborhood, SearchFilters, City, PropertyType } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { startNavigation } from "@/components/layout/navigation-progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { searchLink } from "@/lib/search/filters";
import { cn } from "@/lib/utils";
import {
  AreaRange,
  CONDO,
  CountChips,
  type SearchState,
  PriceRange,
  PropertyTypeSelect,
  NeighborhoodsSelect,
  SelectField,
  GoalSelector,
  initialState,
  activeFiltersCount,
  useNeighborhoods,
} from "./search-fields";

export interface SearchFiltersPanelProps {
  filters: SearchFilters;
  types: PropertyType[];
  cities: City[];
  /** Bairros da cidade atual (ou da cidade padrão quando o portal não exibe cidade). */
  neighborhoods: Neighborhood[];
  maximumValue: number;
  showCity: boolean;
  defaultCitySlug: string;
  /** Rota base dos resultados. */
  base?: string;
  /** Hotsite: restringe bairros ao anunciante. */
  advertiserId?: string;
  /** `lateral`: coluna fixa (lg+). `gaveta`: botão que abre um Sheet (mobile). */
  mode?: "lateral" | "gaveta";
  className?: string;
}

/**
 * Filtros da busca: coluna lateral em `lg+` e gaveta (Sheet) no mobile.
 * O estado local só existe até "Aplicar"; a URL é a fonte de verdade.
 */
export function SearchFiltersPanel({ mode = "lateral", className, ...props }: SearchFiltersPanelProps) {
  const [open, setOpen] = useState(false);
  const active = activeFiltersCount(initialState(props.filters));

  if (mode === "gaveta") {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className={cn("bg-card h-9", className)}>
            <SlidersHorizontal data-icon="inline-start" />
            Filtros
            {active > 0 && (
              <span className="bg-brand text-brand-foreground ml-1 rounded-full px-1.5 py-0.5 text-[11px] leading-none">
                {active}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[92vw] gap-0 sm:max-w-md">
          <SheetHeader className="px-5 pb-3">
            <SheetTitle className="text-brand">Filtrar imóveis</SheetTitle>
            <SheetDescription>Refine a busca e toque em aplicar.</SheetDescription>
          </SheetHeader>
          <FiltersForm {...props} prefix="g" onApply={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside className={className} aria-label="Filtros da busca">
      <SidePanel>
        <h2 className="font-heading flex shrink-0 items-center gap-2 px-5 pt-5 pb-3 text-base font-semibold">
          <SlidersHorizontal className="text-brand size-4" aria-hidden />
          Filtrar imóveis
        </h2>
        <FiltersForm {...props} prefix="l" />
      </SidePanel>
    </aside>
  );
}

const BOTTOM_MARGIN = 16;

/**
 * Bloco fixo da coluna lateral, com altura limitada ao que sobra da tela abaixo dele:
 * os campos rolam por dentro e o rodapé ("Aplicar") fica sempre visível. No topo da
 * página o bloco começa abaixo do título, então a altura acompanha a rolagem até ele
 * grudar; o `max-h` do CSS vale até a hidratação.
 */
function SidePanel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let board = 0;
    const adjust = () => {
      board = 0;
      const top = Math.max(el.getBoundingClientRect().top, 0);
      el.style.maxHeight = `${window.innerHeight - top - BOTTOM_MARGIN}px`;
    };
    const schedule = () => {
      if (!board) board = requestAnimationFrame(adjust);
    };
    adjust();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(board);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="card-elevated sticky top-24 flex max-h-[calc(100dvh-7rem)] flex-col overflow-hidden"
    >
      {children}
    </div>
  );
}

function FiltersForm({
  filters,
  types,
  cities,
  neighborhoods: initialNeighborhoods,
  maximumValue,
  showCity,
  defaultCitySlug,
  base = "/imoveis",
  advertiserId,
  onApply,
  prefix,
}: SearchFiltersPanelProps & { onApply?: () => void; prefix: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [state, setState] = useState<SearchState>(() =>
    initialState({
      ...filters,
      city: filters.city ?? (filters.neighborhoods?.length ? defaultCitySlug : undefined),
    }),
  );
  const effectiveCity = showCity ? state.city : (state.city ?? defaultCitySlug);
  const { neighborhoods, loading } = useNeighborhoods(effectiveCity, initialNeighborhoods, advertiserId);

  const set = (partial: Partial<SearchState>) => setState((e) => ({ ...e, ...partial }));

  function apply(e?: React.FormEvent) {
    e?.preventDefault();
    const final: Partial<SearchFilters> = { ...state, sorting: filters.sorting, page: 1 };
    // Bairro sem cidade é ambíguo (ex.: "Centro"): fixa a cidade padrão do portal.
    if (final.neighborhoods?.length && !final.city) final.city = defaultCitySlug;
    startNavigation();
    start(() => {
      router.push(searchLink(final, base));
      onApply?.();
    });
  }

  function clear() {
    setState(initialState({ goal: state.goal }));
    startNavigation();
    start(() => {
      router.push(searchLink({ goal: state.goal }, base));
      onApply?.();
    });
  }

  return (
    <form onSubmit={apply} className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 [scrollbar-width:thin] grid-cols-[minmax(0,1fr)] content-start gap-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">
        <GoalSelector
          value={state.goal}
          onChange={(o) => set({ goal: o, min_value: undefined, max_value: undefined })}
          size="sm"
          className="w-full"
        />

        <PropertyTypeSelect
          id={`${prefix}-tipo`}
          types={types}
          value={state.types ?? []}
          onChange={(v) => set({ types: v })}
          withTags
        />

        {showCity && (
          <SelectField
            id={`${prefix}-cidade`}
            label="Cidade"
            value={state.city}
            onChange={(v) => set({ city: v, neighborhoods: [] })}
            options={cities.map((c) => ({ value: c.slug, label: c.name }))}
            placeholder="Todas as cidades"
          />
        )}

        <NeighborhoodsSelect
          id={`${prefix}-bairro`}
          neighborhoods={neighborhoods}
          value={state.neighborhoods ?? []}
          onChange={(v) => set({ neighborhoods: v })}
          placeholder={effectiveCity ? "Todos os bairros" : "Escolha a cidade"}
          loading={loading}
          disabled={!effectiveCity}
          withTags
        />

        <SelectField
          id={`${prefix}-condominio`}
          label="Condomínio"
          value={state.condo}
          onChange={(v) => set({ condo: v as SearchState["condo"] })}
          options={CONDO}
          placeholder="Indiferente"
        />

        <CountChips label="Quartos" value={state.bedrooms} onChange={(q) => set({ bedrooms: q })} />

        <CountChips label="Vagas de garagem" value={state.parking_spaces} onChange={(v) => set({ parking_spaces: v })} />

        <PriceRange
          goal={state.goal}
          max={maximumValue}
          minValue={state.min_value}
          maxValue={state.max_value}
          onChange={(min, max) => set({ min_value: min, max_value: max })}
        />

        <AreaRange
          id={`${prefix}-area`}
          min={state.area_min}
          max={state.area_max}
          onChange={(min, max) => set({ area_min: min, area_max: max })}
        />

        <div className="grid gap-1.5">
          <Label htmlFor={`${prefix}-codigo`}>Código do imóvel</Label>
          <div className="relative">
            <Hash
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              id={`${prefix}-codigo`}
              value={state.code ?? ""}
              onChange={(e) => set({ code: e.target.value || undefined })}
              placeholder="Ex.: PI1234"
              className="bg-card h-10 pl-8"
            />
          </div>
        </div>
      </div>

      <div className="bg-card flex shrink-0 gap-2 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_16px_-12px_rgb(0_0_0/0.2)]">
        <Button type="button" variant="ghost" size="lg" onClick={clear} disabled={pending} className="px-3">
          <Eraser data-icon="inline-start" />
          Limpar
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="bg-cta text-cta-foreground hover:bg-cta/90 flex-1"
        >
          {pending ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" />
          ) : (
            <Search data-icon="inline-start" />
          )}
          Aplicar filtros
        </Button>
      </div>
    </form>
  );
}
