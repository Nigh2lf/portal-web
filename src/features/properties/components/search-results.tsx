import type { SearchFilters, PopularSearch, Portal, Advertisement } from "@/lib/api/types";
import { formatNumber, plural } from "@/lib/utils/format";
import type { SearchData } from "@/features/properties/server/search";
import { GoalTabs } from "./goal-tabs";
import { EmptyState } from "./empty-state";
import { SearchFiltersPanel } from "./search-filters-panel";
import { PropertyList } from "./property-list";
import { SortingSelect } from "./sorting-select";
import { SearchPagination } from "./pagination";
import { ViewArea } from "./view-area";
import { ViewToggle } from "./view-toggle";
import type { PropertiesView } from "../view-config";

interface Props {
  portal: Portal;
  filters: SearchFilters;
  data: SearchData;
  favorites: string[];
  banner?: Advertisement | null;
  suggestions?: PopularSearch[];
  base?: string;
  /** Hotsite: restringe bairros do filtro ao anunciante. */
  advertiserId?: string;
  /** Grade (padrão) ou um imóvel por linha. */
  view?: PropertiesView;
}

/** Layout da busca (filtros + abas + ordenação + cards + paginação). Usado em `/imoveis` e no hotsite. */
export function SearchResults({
  portal,
  filters,
  data,
  favorites,
  banner,
  suggestions,
  base = "/imoveis",
  advertiserId,
  view = "grade",
}: Props) {
  const { result, types, cities, neighborhoods, defaultCitySlug } = data;
  const start = (result.page - 1) * result.per_page + 1;
  const end = Math.min(result.total, result.page * result.per_page);

  const key = JSON.stringify({ ...filters, page: 0, sorting: "" });
  const filterProps = {
    filters,
    types,
    cities,
    neighborhoods,
    maximumValue: result.max_value,
    showCity: portal.show_city,
    defaultCitySlug,
    base,
    advertiserId,
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[288px_minmax(0,1fr)] lg:gap-8">
      <SearchFiltersPanel key={key} mode="lateral" className="hidden lg:block" {...filterProps} />

      <ViewArea initial={view} className="min-w-0">
        <section aria-label="Resultados" className="min-w-0 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <GoalTabs filters={filters} counters={result.counters} base={base} />
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <SearchFiltersPanel key={`g-${key}`} mode="gaveta" className="lg:hidden" {...filterProps} />
              <SortingSelect filters={filters} base={base} />
              <ViewToggle />
            </div>
          </div>

          <p className="text-muted-foreground text-sm" aria-live="polite">
            {result.total === 0 ? (
              "Nenhum imóvel encontrado"
            ) : (
              <>
                Mostrando <strong className="text-foreground">{start}</strong>–
                <strong className="text-foreground">{end}</strong> de{" "}
                <strong className="text-foreground">{formatNumber(result.total)}</strong>{" "}
                {plural(result.total, "imóvel", "imóveis")}
              </>
            )}
          </p>

          {result.total === 0 ? (
            <EmptyState
              filters={filters}
              counters={result.counters}
              suggestions={suggestions}
              base={base}
            />
          ) : (
            <PropertyList
              properties={result.results}
              goal={filters.goal}
              favorites={favorites}
              portalName={portal.name}
              banner={banner}
              columns={3}
              toggleable
            />
          )}

          <SearchPagination
            page={result.page}
            totalPages={result.total_pages}
            filters={filters}
            base={base}
          />
        </section>
      </ViewArea>
    </div>
  );
}
