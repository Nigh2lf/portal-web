import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, ImageIcon, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { EmptyState } from "@/features/panel/components/empty-state";
import { PropertyForm } from "@/features/panel/components/property-form";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { isLegacyId, linkPreview } from "@/features/panel/utils";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Editar imóvel", noindex: true, path: `/painel/imoveis/${id}/editar` });
}

export default async function EditPropertyPage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await requireSession(`/painel/imoveis/${id}/editar`);

  if (isLegacyId(id)) return <LegacyProperty />;

  const [repo, portal] = await Promise.all([getRepository(), getPortal()]);
  const property = await repo.getMyProperty(session.advertiser_id, id);
  if (!property) notFound();

  const [types, cities, neighborhoods, amenities, usage] = await Promise.all([
    repo.listTypes(),
    repo.listCities(portal.id),
    repo.listNeighborhoods({ cityId: property.city_id }),
    repo.listAmenities(),
    repo.getPlanUsage(session.advertiser_id),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title={`Editar imóvel ${property.code}`}
        description={property.title}
        crumbs={[{ name: "Meus imóveis", href: "/painel/imoveis" }, { name: property.code }]}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/painel/imoveis/${property.id}/fotos`}>
                <ImageIcon data-icon="inline-start" /> Fotos ({property.photos.length})
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a href={linkPreview(property)} target="_blank" rel="noopener noreferrer">
                <Eye data-icon="inline-start" /> Pré-visualizar
              </a>
            </Button>
          </>
        }
      />
      <PropertyForm property={property} types={types} cities={cities} initialNeighborhoods={neighborhoods} amenities={amenities} usage={usage} />
    </div>
  );
}

function LegacyProperty() {
  return (
    <div className="flex flex-col gap-6">
      <PanelHeader title="Imóvel não encontrado" crumbs={[{ name: "Meus imóveis", href: "/painel/imoveis" }, { name: "Editar" }]} />
      <EmptyState
        icon={SearchX}
        title="Este link veio do site antigo"
        description="Os endereços do painel mudaram. Localize o imóvel pelo código na sua lista para continuar editando."
        action={
          <Button asChild>
            <Link href="/painel/imoveis">Ir para meus imóveis</Link>
          </Button>
        }
      />
    </div>
  );
}
