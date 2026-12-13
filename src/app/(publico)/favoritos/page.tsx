import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Search } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ClearFavoritesButton } from "@/features/favorites/components/clear-favorites-button";
import { PropertyList } from "@/features/properties/components/property-list";
import { getRepository } from "@/lib/api";
import { readFavorites } from "@/lib/favorites/cookie";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { plural } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Imóveis favoritos", description: `Sua lista de imóveis favoritos no ${portal.name}.`, path: "/favoritos", noindex: true });
}

export default async function FavoritesPage() {
  const [portal, repo, ids] = await Promise.all([getPortal(), getRepository(), readFavorites()]);
  const properties = ids.length ? await repo.listPropertiesByIds(portal.id, ids) : [];
  // Mantém a ordem em que foram favoritados (mais recente primeiro).
  const order = new Map(ids.map((id, i) => [id, i]));
  properties.sort((a, b) => (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0));
  const total = properties.length;

  return (
    <>
      <PageHeader
        title="Imóveis favoritos"
        subtitle={total ? `Você salvou ${total} ${plural(total, "imóvel", "imóveis")}. A lista fica guardada neste navegador por 30 dias.` : "Salve imóveis com o coração para compará-los depois."}
        crumbs={[{ name: "Favoritos" }]}
        actions={total > 0 ? <ClearFavoritesButton /> : undefined}
        compact
      />
      <Container className="py-8">
        {total === 0 ? (
          <div className="card-elevated mx-auto flex max-w-xl flex-col items-center gap-5 px-6 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Heart className="size-8" aria-hidden />
            </span>
            <div>
              <h2 className="font-heading text-xl font-semibold">Nenhum favorito ainda</h2>
              <p className="mt-2 text-sm text-muted-foreground">Ao navegar pelos anúncios, toque no coração para guardar os imóveis que mais gostou. Eles aparecem aqui para você comparar e entrar em contato.</p>
            </div>
            <Button asChild size="lg" className="bg-cta text-cta-foreground hover:bg-cta/90">
              <Link href="/imoveis">
                <Search data-icon="inline-start" />
                Buscar imóveis
              </Link>
            </Button>
          </div>
        ) : (
          <PropertyList properties={properties} favorites={ids} portalName={portal.name} favoritesMode columns={3} />
        )}
      </Container>
    </>
  );
}
