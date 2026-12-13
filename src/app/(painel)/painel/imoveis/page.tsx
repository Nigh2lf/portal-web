import type { Metadata } from "next";
import Link from "next/link";
import { Building2, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { EmptyState } from "@/features/panel/components/empty-state";
import { PropertiesFilters } from "@/features/panel/components/properties-filters";
import { PropertiesList } from "@/features/panel/components/properties-list";
import { NewPropertyButton } from "@/features/panel/components/new-property-button";
import { PanelPagination } from "@/features/panel/components/panel-pagination";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { myPropertiesFiltersFrom, queryFrom, type SearchParamsLike } from "@/features/panel/utils";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Meus imóveis", noindex: true, path: "/painel/imoveis" });
}

export default async function MyPropertiesPage({ searchParams }: { searchParams: Promise<SearchParamsLike> }) {
  const session = await requireSession("/painel/imoveis");
  const sp = await searchParams;
  const filters = myPropertiesFiltersFrom(sp);
  const [repo, portal] = await Promise.all([getRepository(), getPortal()]);

  const [list, usage, types, cities] = await Promise.all([
    repo.listMyProperties(session.advertiser_id, filters),
    repo.getPlanUsage(session.advertiser_id),
    repo.listTypes(),
    repo.listCities(portal.id),
  ]);

  const hasFilter = Boolean(filters.search || filters.goal || filters.status || filters.type || filters.city);
  const pageHref = (page: number) => `/painel/imoveis${queryFrom({ busca: filters.search, goal: filters.goal, status: filters.status, tipo: filters.type, cidade: filters.city, page: page > 1 ? page : undefined })}`;
  const available = Math.max(0, usage.plan.properties - usage.properties_used);

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader
        title="Meus imóveis"
        description={
          <>
            Plano <strong className="text-foreground">{usage.plan.name}</strong>: utilizado <strong className="text-foreground">{usage.properties_used}</strong> de{" "}
            <strong className="text-foreground">{usage.plan.properties}</strong> {usage.plan.properties === 1 ? "imóvel ativo" : "imóveis ativos"} · disponível {available}.
          </>
        }
        crumbs={[{ name: "Meus imóveis" }]}
        actions={<NewPropertyButton usage={usage} />}
      />

      <PropertiesFilters filters={filters} types={types} cities={cities} />

      {list.total === 0 ? (
        hasFilter ? (
          <EmptyState
            icon={SearchX}
            title="Nenhum imóvel com esses filtros"
            description="Tente ampliar a busca ou limpar os filtros."
            action={
              <Button asChild variant="outline">
                <Link href="/painel/imoveis">Limpar filtros</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState icon={Building2} title="Você ainda não cadastrou imóveis" description="Cadastre seu primeiro anúncio e adicione fotos para começar a receber contatos." action={<NewPropertyButton usage={usage} />} />
        )
      ) : (
        <>
          <PropertiesList properties={list.results} />
          <PanelPagination data={list} hrefFor={pageHref} itemsLabel="imóveis" />
        </>
      )}
    </div>
  );
}
