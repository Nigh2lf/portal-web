import type { Metadata } from "next";
import { Download, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { EmptyState } from "@/features/panel/components/empty-state";
import { PropertyRequestsList } from "@/features/panel/components/property-requests-list";
import { OffersTable } from "@/features/panel/components/offers-table";
import { PanelPagination } from "@/features/panel/components/panel-pagination";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { PeriodFilter } from "@/features/panel/components/period-filter";
import { daysAgoISO, endOfMonthISO, todayISO, startOfMonthISO, pageFrom, periodFrom, queryFrom, type SearchParamsLike } from "@/features/panel/utils";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Ofertas recebidas", noindex: true, path: "/painel/ofertas" });
}

const PER_PAGE = 20;

export default async function OffersPage({ searchParams }: { searchParams: Promise<SearchParamsLike> }) {
  const session = await requireSession("/painel/ofertas");
  const sp = await searchParams;
  const { start, end } = periodFrom(sp, { start: daysAgoISO(30), end: todayISO() });
  const page = pageFrom(sp);
  const [repo, portal] = await Promise.all([getRepository(), getPortal()]);

  const [messages, advertiser] = await Promise.all([
    repo.listMessages(session.advertiser_id, { start, end, page, per_page: PER_PAGE }),
    repo.getAdvertiser(session.advertiser_id),
  ]);

  // Slugs dos imóveis citados (para o link ao anúncio).
  const ids = Array.from(new Set(messages.results.map((m) => m.property_id).filter((x): x is string => Boolean(x))));
  const summaries = ids.length ? await repo.listPropertiesByIds(portal.id, ids) : [];
  const slugs = Object.fromEntries(summaries.map((r) => [r.id, r.slug]));

  const receivesPropertyRequests = Boolean(advertiser?.receives_requests);
  const [property_requests, types, cities, neighborhoods] = receivesPropertyRequests
    ? await Promise.all([repo.listReceivedPropertyRequests(session.advertiser_id), repo.listTypes(), repo.listCities(portal.id), repo.listNeighborhoods({ portalId: portal.id })])
    : [[], [], [], []];

  const pageHref = (p: number) => `/painel/ofertas${queryFrom({ start, end, page: p > 1 ? p : undefined })}`;
  const today = todayISO();

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader title="Ofertas recebidas" description="Mensagens enviadas por interessados nos seus anúncios. Responda rápido: leads atendidos na primeira hora convertem muito mais." crumbs={[{ name: "Ofertas recebidas" }]} />

      <PeriodFilter
        action="/painel/ofertas"
        start={start}
        end={end}
        shortcuts={[
          { label: "Últimos 7 dias", start: daysAgoISO(7), end: today },
          { label: "Últimos 30 dias", start: daysAgoISO(30), end: today },
          { label: "Este mês", start: startOfMonthISO(), end: today },
          { label: "Mês passado", start: startOfMonthISO(-1), end: endOfMonthISO(-1) },
          { label: "Últimos 90 dias", start: daysAgoISO(90), end: today },
        ]}
        extra={
          <Button asChild variant="outline" size="sm" className="h-8">
            <a href={`/api/painel/ofertas/exportar${queryFrom({ start, end })}`} download>
              <Download data-icon="inline-start" /> Exportar CSV
            </a>
          </Button>
        }
      />

      {messages.total === 0 ? (
        <EmptyState icon={Inbox} title="Nenhuma oferta neste período" description="Ajuste o período ou aguarde: as mensagens enviadas pelos interessados aparecem aqui assim que chegam." />
      ) : (
        <>
          <OffersTable messages={messages.results} slugs={slugs} />
          <PanelPagination data={messages} hrefFor={pageHref} itemsLabel="mensagens" />
        </>
      )}

      {receivesPropertyRequests && (
        <section aria-labelledby="titulo-encomendas" className="mt-4 flex flex-col gap-3">
          <div>
            <h2 id="titulo-encomendas" className="text-lg font-semibold">
              Encomendas recebidas
            </h2>
            <p className="text-sm text-muted-foreground">Pedidos de imóveis feitos por visitantes do portal e compartilhados com anunciantes parceiros do seu plano.</p>
          </div>
          <PropertyRequestsList property_requests={property_requests} types={types} cities={cities} neighborhoods={neighborhoods} />
        </section>
      )}
    </div>
  );
}
