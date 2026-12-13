"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Hash, LoaderCircle, Search } from "lucide-react";
import type { Neighborhood, SearchFilters, City, PropertyType } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { startNavigation } from "@/components/layout/navigation-progress";
import {
  CONDO,
  CountChips,
  type SearchState,
  PriceRange,
  PropertyTypeSelect,
  NeighborhoodsSelect,
  SelectField,
  GoalSelector,
  initialState,
  useNeighborhoods,
} from "@/features/properties/components/search-fields";
import { searchLink } from "@/lib/search/filters";

interface Props {
  types: PropertyType[];
  cities: City[];
  initialNeighborhoods: Neighborhood[];
  showCity: boolean;
  defaultCitySlug: string;
}

/** Formulário de busca do hero da home (paridade com `Pesquisa()` do legado). */
export function HomeSearchForm({ types, cities, initialNeighborhoods, showCity, defaultCitySlug }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [state, setState] = useState<SearchState>(() => initialState({}));
  const effectiveCity = showCity ? state.city : defaultCitySlug;
  const { neighborhoods, loading } = useNeighborhoods(effectiveCity, initialNeighborhoods);
  const set = (p: Partial<SearchState>) => setState((e) => ({ ...e, ...p }));

  function search(e: React.FormEvent) {
    e.preventDefault();
    const final: Partial<SearchFilters> = { ...state, page: 1 };
    if (final.neighborhoods?.length && !final.city) final.city = defaultCitySlug;
    startNavigation();
    start(() => router.push(searchLink(final)));
  }

  return (
    <form onSubmit={search} className="card-elevated grid gap-4 p-4 sm:p-6" aria-label="Buscar imóveis">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <GoalSelector
          value={state.goal}
          onChange={(o) => set({ goal: o, min_value: undefined, max_value: undefined })}
        />
        <Link
          href="/imoveis"
          className="text-muted-foreground hover:text-brand flex items-center gap-1 text-sm"
        >
          <Hash className="size-3.5" aria-hidden />
          Buscar por código
        </Link>
      </div>

      <div
        className={
          showCity
            ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
            : "grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        }
      >
        <PropertyTypeSelect id="h-tipo" types={types} value={state.types ?? []} onChange={(v) => set({ types: v })} />
        {showCity && (
          <SelectField
            id="h-cidade"
            label="Cidade"
            value={state.city}
            onChange={(v) => set({ city: v, neighborhoods: [] })}
            options={cities.map((c) => ({ value: c.slug, label: c.name }))}
            placeholder="Todas as cidades"
          />
        )}
        <NeighborhoodsSelect
          id="h-bairro"
          neighborhoods={neighborhoods}
          value={state.neighborhoods ?? []}
          onChange={(v) => set({ neighborhoods: v })}
          placeholder={effectiveCity ? "Todos os bairros" : "Escolha a cidade"}
          loading={loading}
          disabled={!effectiveCity}
        />
        <SelectField
          id="h-condominio"
          label="Condomínio"
          value={state.condo}
          onChange={(v) => set({ condo: v as SearchState["condo"] })}
          options={CONDO}
          placeholder="Indiferente"
        />
        <CountChips label="Quartos" value={state.bedrooms} onChange={(q) => set({ bedrooms: q })} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <PriceRange
          goal={state.goal}
          max={10000000}
          minValue={state.min_value}
          maxValue={state.max_value}
          onChange={(min, max) => set({ min_value: min, max_value: max })}
          inline
        />
        <Button
          type="submit"
          disabled={pending}
          className="bg-cta text-cta-foreground hover:bg-cta/90 h-10 w-full lg:w-auto lg:px-8"
        >
          {pending ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" />
          ) : (
            <Search data-icon="inline-start" />
          )}
          Buscar imóveis
        </Button>
      </div>
    </form>
  );
}
