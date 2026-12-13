import type { PropertySummary, Goal, Advertisement } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { AdvertisementBanner } from "./advertisement-banner";
import { PropertyCard } from "./property-card";

interface Props {
  properties: PropertySummary[];
  goal?: Goal;
  favorites: string[];
  portalName: string;
  /** Banner inserido após o 6º card (categoria `banner_lista`). */
  banner?: Advertisement | null;
  favoritesMode?: boolean;
  columns?: 2 | 3 | 4;
  /**
   * Dentro de `<ViewArea>`: segue a escolha grade / um por linha do visitante
   * (`data-visao` no contêiner), sem nova requisição.
   */
  toggleable?: boolean;
  className?: string;
}

// Em "lista" a grade vira uma coluna a partir do sm (no celular já é uma coluna).
const SINGLE_COLUMN_LIST =
  "group-data-[visao=lista]/visao:gap-4 sm:group-data-[visao=lista]/visao:grid-cols-1 lg:group-data-[visao=lista]/visao:grid-cols-1 xl:group-data-[visao=lista]/visao:grid-cols-1";

export function PropertyList({
  properties,
  goal,
  favorites,
  portalName,
  banner,
  favoritesMode,
  columns = 3,
  toggleable,
  className,
}: Props) {
  const set = new Set(favorites);
  const grid = cn(
    "grid gap-5 sm:grid-cols-2",
    columns === 3 && "xl:grid-cols-3",
    columns === 4 && "lg:grid-cols-3 xl:grid-cols-4",
    toggleable && SINGLE_COLUMN_LIST,
    className,
  );
  const before = banner ? properties.slice(0, 6) : properties;
  const after = banner ? properties.slice(6) : [];
  const card = (i: PropertySummary, idx: number) => (
    <PropertyCard
      key={i.id}
      property={i}
      goal={goal}
      favorite={set.has(i.id)}
      portalName={portalName}
      priority={idx < 3}
      favoritesMode={favoritesMode}
      toggleable={toggleable}
    />
  );

  return (
    <div className="space-y-6">
      <div className={grid}>{before.map(card)}</div>
      {banner && properties.length > 0 && <AdvertisementBanner ad={banner} />}
      {after.length > 0 && <div className={grid}>{after.map((i) => card(i, 99))}</div>}
    </div>
  );
}
