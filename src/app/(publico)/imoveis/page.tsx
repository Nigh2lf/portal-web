import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Container } from "@/components/layout/container";
import { SearchPageSkeleton } from "@/features/properties/components/search-skeleton";
import { SearchResults } from "@/features/properties/components/search-results";
import { searchProperties, loadSearch, resolveLegacyIds } from "@/features/properties/server/search";
import { getRepository } from "@/lib/api";
import type { SearchFilters, Portal } from "@/lib/api/types";
import { searchLink, parseFilters } from "@/lib/search/filters";
import { readFavorites } from "@/lib/favorites/cookie";
import { readView } from "@/features/properties/view";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";

export async function generateMetadata({ searchParams }: PageProps<"/imoveis">): Promise<Metadata> {
  const [sp, portal] = await Promise.all([searchParams, getPortal()]);
  const filters = parseFilters(sp);
  const result = await searchProperties(portal.id, filters);
  const title = filters.page > 1 ? `${result.title} - Página ${filters.page}` : result.title;
  return buildMetadata(portal, {
    title,
    description: result.seo_description,
    path: searchLink(filters),
    image: result.results[0]?.main_photo_url ?? undefined,
    noindex: Boolean(filters.code || filters.advertiser),
  });
}

/**
 * A página em si só resolve o portal e os filtros (rápido). A consulta à API fica
 * em `SearchBody`, dentro de um Suspense com `key` dos filtros: assim o skeleton
 * aparece também quando só a query string muda (abas, ordenação, paginação),
 * caso em que o `loading.tsx` não é exibido pelo App Router.
 */
export default async function SearchPage({ searchParams }: PageProps<"/imoveis">) {
  const [sp, portal] = await Promise.all([searchParams, getPortal()]);
  const filters = parseFilters(sp);

  const cleanUrl = await resolveLegacyIds(sp, portal.id, filters);
  if (cleanUrl) redirect(cleanUrl);

  return (
    <Suspense key={JSON.stringify(filters)} fallback={<SearchPageSkeleton />}>
      <SearchBody portal={portal} filters={filters} />
    </Suspense>
  );
}

async function SearchBody({ portal, filters }: { portal: Portal; filters: SearchFilters }) {
  const [repo, favorites, view] = await Promise.all([getRepository(), readFavorites(), readView()]);
  const [data, banner] = await Promise.all([loadSearch(portal, filters), repo.getAdvertisement(portal.id, "banner_lista")]);
  const suggestions = data.result.total === 0 ? await repo.getPopularSearches(portal.id, 8) : [];

  const crumbs = [{ name: "Imóveis", href: "/imoveis" }, { name: data.result.title }];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Imóveis", href: "/imoveis" }, { name: data.result.title, href: searchLink(filters) }])} />
      <PageHeader title={data.result.title} subtitle={`Imóveis anunciados no ${portal.name}. Filtre por bairro, tipo, quartos e faixa de preço.`} crumbs={crumbs} compact />
      <Container className="py-6 sm:py-8">
        <SearchResults portal={portal} filters={filters} data={data} favorites={favorites} banner={banner} suggestions={suggestions} view={view} />
      </Container>
    </>
  );
}
