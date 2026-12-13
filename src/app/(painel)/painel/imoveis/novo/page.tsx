import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { PropertyForm } from "@/features/panel/components/property-form";
import { PanelHeader } from "@/features/panel/components/panel-header";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Novo imóvel", noindex: true, path: "/painel/imoveis/novo" });
}

export default async function NewPropertyPage() {
  const session = await requireSession("/painel/imoveis/novo");
  const [repo, portal] = await Promise.all([getRepository(), getPortal()]);
  const [types, cities, amenities, usage] = await Promise.all([repo.listTypes(), repo.listCities(portal.id), repo.listAmenities(), repo.getPlanUsage(session.advertiser_id)]);
  const limitReached = usage.properties_used >= usage.plan.properties;

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader title="Novo imóvel" description="Preencha os dados do anúncio. Na próxima etapa você adiciona as fotos." crumbs={[{ name: "Meus imóveis", href: "/painel/imoveis" }, { name: "Novo imóvel" }]} />

      {limitReached && (
        <Alert className="border-warning/40 bg-warning/10">
          <TriangleAlert />
          <AlertTitle>Limite de imóveis ativos atingido</AlertTitle>
          <AlertDescription>
            Seu {usage.plan.name} permite {usage.plan.properties} {usage.plan.properties === 1 ? "imóvel ativo" : "imóveis ativos"} e todos estão em uso. Você pode salvar este imóvel como inativo, desativar outro anúncio ou{" "}
            <Button asChild variant="link" className="h-auto p-0 text-sm">
              <Link href="/planos">
                mudar de plano <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
            .
          </AlertDescription>
        </Alert>
      )}

      <PropertyForm types={types} cities={cities} initialNeighborhoods={[]} amenities={amenities} usage={usage} />
    </div>
  );
}
