import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, PartyPopper, Pencil, SearchX } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { EmptyState } from "@/features/panel/components/empty-state";
import { PhotosManager } from "@/features/panel/components/photos-manager";
import { PhotosUploader } from "@/features/panel/components/photos-uploader";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { isLegacyId, linkPreview, first, type SearchParamsLike } from "@/features/panel/utils";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Fotos do imóvel", noindex: true, path: `/painel/imoveis/${id}/fotos` });
}

export default async function PropertyPhotosPage({ params, searchParams }: { params: Params; searchParams: Promise<SearchParamsLike> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const session = await requireSession(`/painel/imoveis/${id}/fotos`);

  if (isLegacyId(id)) {
    return (
      <div className="flex flex-col gap-6">
        <PanelHeader title="Imóvel não encontrado" crumbs={[{ name: "Meus imóveis", href: "/painel/imoveis" }, { name: "Fotos" }]} />
        <EmptyState
          icon={SearchX}
          title="Este link veio do site antigo"
          description="Os endereços do painel mudaram. Localize o imóvel pelo código na sua lista para gerenciar as fotos."
          action={
            <Button asChild>
              <Link href="/painel/imoveis">Ir para meus imóveis</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const repo = await getRepository();
  const [property, usage] = await Promise.all([repo.getMyProperty(session.advertiser_id, id), repo.getPlanUsage(session.advertiser_id)]);
  if (!property) notFound();

  const isNew = first(sp.novo) === "1";
  const limit = usage.plan.photos;

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title={`Fotos do imóvel ${property.code}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{property.title}</span>
            <Badge variant="outline" className="tabular-nums">
              {property.photos.length} de {limit} fotos (limite do plano)
            </Badge>
          </span>
        }
        crumbs={[{ name: "Meus imóveis", href: "/painel/imoveis" }, { name: property.code, href: `/painel/imoveis/${property.id}/editar` }, { name: "Fotos" }]}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href={`/painel/imoveis/${property.id}/editar`}>
                <Pencil data-icon="inline-start" /> Editar dados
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

      {isNew && (
        <Alert className="border-success/30 bg-success/10">
          <PartyPopper className="text-success" />
          <AlertTitle>Imóvel cadastrado!</AlertTitle>
          <AlertDescription>Agora adicione as fotos. Anúncios com imagens de qualidade aparecem melhor e recebem mais contatos.</AlertDescription>
        </Alert>
      )}

      <PhotosUploader propertyId={property.id} currentTotal={property.photos.length} limit={limit} />
      <PhotosManager propertyId={property.id} photos={property.photos} />
    </div>
  );
}
