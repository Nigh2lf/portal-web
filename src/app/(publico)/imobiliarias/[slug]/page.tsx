import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { AdvertiserSummary, SearchFilters, Portal } from "@/lib/api/types";
import { Container } from "@/components/layout/container";
import { AdvertiserBox } from "@/features/properties/components/advertiser-box";
import { SearchBodySkeleton } from "@/features/properties/components/search-skeleton";
import { SearchResults } from "@/features/properties/components/search-results";
import { loadSearch } from "@/features/properties/server/search";
import { getRepository } from "@/lib/api";
import { GOALS, searchLink, parseFilters } from "@/lib/search/filters";
import { readFavorites } from "@/lib/favorites/cookie";
import { readView } from "@/features/properties/view";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { formatNumber, plural } from "@/lib/utils/format";

type Props = PageProps<"/imobiliarias/[slug]">;

async function resolver(props: Props) {
  const [{ slug }, sp, portal, repo] = await Promise.all([props.params, props.searchParams, getPortal(), getRepository()]);
  const advertiser = await repo.getPublicAdvertiser(portal.id, slug);
  return { slug, sp, portal, repo, anunciante: advertiser };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, portal, anunciante: advertiser } = await resolver(props);
  if (!advertiser) return buildMetadata(portal, { title: "Anunciante não encontrado", noindex: true });
  const type = advertiser.type === "imobiliaria" ? "Imobiliária" : advertiser.type === "corretor" ? "Corretor" : "Anunciante";
  return buildMetadata(portal, {
    title: `${advertiser.name} - Imóveis à venda e para alugar`,
    description: `${type} ${advertiser.name}${advertiser.creci ? ` (CRECI ${advertiser.creci})` : ""}${advertiser.address ? `, ${advertiser.address}` : ""}. ${advertiser.total_properties} imóveis anunciados no ${portal.name}.`,
    path: `/imobiliarias/${slug}`,
    image: advertiser.logo_url,
  });
}

export default async function HotsitePage(props: Props) {
  const { slug, sp, portal, anunciante: advertiser } = await resolver(props);
  if (!advertiser) notFound();

  const base = `/imobiliarias/${slug}`;
  // Na UI o anunciante está no caminho; só a chamada ao repositório recebe o filtro.
  const filtersUI: SearchFilters = { ...parseFilters(sp), advertiser: undefined };

  const directory = `/${portal.agencies_slug}`;
  const typeLabel = advertiser.type === "imobiliaria" ? "Imobiliária" : advertiser.type === "corretor" ? "Corretor" : "Anunciante";

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Imobiliárias", href: directory }, { name: advertiser.name, href: base }])} />

      <section className="border-b bg-gradient-to-br from-brand-soft/80 via-background to-background">
        <Container className="py-6 sm:py-8">
          <nav aria-label="Navegação estrutural" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground">
                  Início
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                <Link href={directory} className="hover:text-foreground">
                  Imobiliárias
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                <span className="text-foreground" aria-current="page">
                  {advertiser.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="card-elevated grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
            <div>
              <h1 className="sr-only">
                {typeLabel} {advertiser.name}
              </h1>
              <AdvertiserBox advertiser={advertiser} portalName={portal.name} complete linkHotsite={false} className="sm:max-w-md" />
            </div>
            <dl className="grid grid-cols-3 gap-3 lg:w-80">
              {GOALS.map((o) => {
                const total = advertiser.totals_by_goal[o.value];
                return (
                  <div key={o.value} className="rounded-xl bg-muted/60 px-3 py-3 text-center">
                    <dt className="text-xs font-medium text-muted-foreground">{o.label}</dt>
                    <dd className="mt-1 font-heading text-2xl font-bold text-brand tabular-nums">
                      <Link href={searchLink({ goal: o.value }, base)} className="hover:underline">
                        {formatNumber(total)}
                      </Link>
                    </dd>
                  </div>
                );
              })}
              <div className="col-span-3 text-center text-xs text-muted-foreground">
                {formatNumber(advertiser.total_properties)} {plural(advertiser.total_properties, "imóvel anunciado", "imóveis anunciados")} no {portal.name}
              </div>
            </dl>
          </div>
        </Container>
      </section>

      <Container className="py-6 sm:py-8">
        <h2 className="mb-5 text-2xl font-bold text-brand">Imóveis de {advertiser.name}</h2>
        {/* `key` nos filtros: o skeleton aparece também quando só a query string muda. */}
        <Suspense key={JSON.stringify(filtersUI)} fallback={<SearchBodySkeleton />}>
          <HotsiteResults portal={portal} advertiser={advertiser} filters={filtersUI} base={base} />
        </Suspense>
      </Container>
    </>
  );
}

/** Parte lenta (busca na API), separada para a página responder antes dela. */
async function HotsiteResults({ portal, advertiser, filters, base }: { portal: Portal; advertiser: AdvertiserSummary; filters: SearchFilters; base: string }) {
  const [repo, favorites, view] = await Promise.all([getRepository(), readFavorites(), readView()]);
  const filtersRepo: SearchFilters = { ...filters, advertiser: advertiser.slug };
  const [data, banner] = await Promise.all([loadSearch(portal, filtersRepo, { advertiserId: advertiser.id }), repo.getAdvertisement(portal.id, "banner_lista")]);
  return <SearchResults portal={portal} filters={filters} data={data} favorites={favorites} banner={banner} base={base} advertiserId={advertiser.id} view={view} />;
}
