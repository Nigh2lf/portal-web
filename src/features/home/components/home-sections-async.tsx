import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyListSkeleton } from "@/features/properties/components/property-card-skeleton";
import { getRepository } from "@/lib/api";
import type { Portal } from "@/lib/api/types";
import { NeighborhoodsSection, FeaturedSection, MostSearchedSection } from "./home-sections";

/*
 * Seções da home que chegam depois do topo (hero e busca). Cada uma vai dentro de
 * um `Suspense` próprio, então a mais lenta não segura as outras.
 */

export async function HomeFeatured({ portal, favorites }: { portal: Portal; favorites: string[] }) {
  const featured = await (await getRepository()).listFeatured(portal.id);
  return <FeaturedSection featured={featured} portal={portal} favorites={favorites} />;
}

export async function HomeMostSearched({ portal }: { portal: Portal }) {
  const searches = await (await getRepository()).getPopularSearches(portal.id, 15);
  return <MostSearchedSection searches={searches} />;
}

export async function HomeNeighborhoods({ portal }: { portal: Portal }) {
  const neighborhoods = await (await getRepository()).listMostListedNeighborhoods(portal.id);
  return <NeighborhoodsSection neighborhoods={neighborhoods} />;
}

function TitleSkeleton() {
  return (
    <div className="mb-6 space-y-2">
      <Skeleton className="h-7 w-64" />
      <Skeleton className="h-4 w-80 max-w-full" />
    </div>
  );
}

export function HomeFeaturedSkeleton() {
  return (
    <section className="py-12 sm:py-16" aria-busy="true" aria-label="Carregando imóveis em destaque">
      <Container>
        <TitleSkeleton />
        <PropertyListSkeleton quantity={4} />
      </Container>
    </section>
  );
}

export function HomeMostSearchedSkeleton() {
  return (
    <section
      className="bg-brand-soft/50 py-12 sm:py-16"
      aria-busy="true"
      aria-label="Carregando imóveis mais procurados"
    >
      <Container>
        <TitleSkeleton />
        <div className="flex flex-wrap gap-2.5">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="h-9 rounded-full" style={{ width: `${140 + ((i * 37) % 120)}px` }} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function HomeNeighborhoodsSkeleton() {
  return (
    <section className="py-12 sm:py-16" aria-busy="true" aria-label="Carregando bairros mais anunciados">
      <Container>
        <TitleSkeleton />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </Container>
    </section>
  );
}
