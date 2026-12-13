import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getRepository } from "@/lib/api";
import type { Goal, Portal } from "@/lib/api/types";
import { PropertyListSkeleton } from "./property-card-skeleton";
import { PropertyList } from "./property-list";

interface Props {
  portal: Portal;
  propertySlug: string;
  goal?: Goal;
  seeMoreHref: string;
  favorites: string[];
}

/** Imóveis relacionados, carregados depois do detalhe (vai dentro de um `Suspense`). */
export async function RelatedProperties({ portal, propertySlug, goal, seeMoreHref, favorites }: Props) {
  const repo = await getRepository();
  const related = await repo.listRelated(portal.id, propertySlug);
  if (!related.length) return null;
  return (
    <section className="mt-14" aria-labelledby="relacionados">
      <div className="mb-5 flex items-end justify-between gap-3">
        <h2 id="relacionados" className="text-brand text-2xl font-bold">
          Imóveis relacionados
        </h2>
        <Button asChild variant="ghost" className="text-brand">
          <Link href={seeMoreHref}>Ver mais</Link>
        </Button>
      </div>
      <PropertyList
        properties={related}
        goal={goal}
        favorites={favorites}
        portalName={portal.name}
        columns={3}
      />
    </section>
  );
}

export function RelatedPropertiesSkeleton() {
  return (
    <section className="mt-14" aria-busy="true" aria-label="Carregando imóveis relacionados">
      <Skeleton className="mb-5 h-8 w-64" />
      <PropertyListSkeleton quantity={3} />
    </section>
  );
}
