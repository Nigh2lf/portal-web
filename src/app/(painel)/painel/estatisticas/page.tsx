import type { Metadata } from "next";
import { BarChart3, Building2, Eye, Inbox, MessageSquare, Percent, Phone, Search, Users } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { formatNumber } from "@/lib/utils/format";
import { EmptyState } from "@/features/panel/components/empty-state";
import { BarChart } from "@/features/panel/components/bar-chart";
import { KpiTile } from "@/features/panel/components/kpi-tile";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { PeriodFilter } from "@/features/panel/components/period-filter";
import { daysAgoISO, endOfMonthISO, formatShortDate, todayISO, startOfMonthISO, periodFrom, type SearchParamsLike } from "@/features/panel/utils";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Estatísticas", noindex: true, path: "/painel/estatisticas" });
}

export default async function StatisticsPage({ searchParams }: { searchParams: Promise<SearchParamsLike> }) {
  const session = await requireSession("/painel/estatisticas");
  const sp = await searchParams;
  const today = todayISO();
  const { start, end } = periodFrom(sp, { start: startOfMonthISO(), end: today });
  const [repo, portal] = await Promise.all([getRepository(), getPortal()]);

  const [period, monthly] = await Promise.all([repo.getPeriodStatistics(session.advertiser_id, start, end), repo.getMonthlyStatistics(session.advertiser_id, 6)]);

  const fee = period.views > 0 ? (period.total_leads / period.views) * 100 : 0;
  const byProperty = [...period.by_property].sort((a, b) => b.views - a.views);
  const slugsById = byProperty.length ? Object.fromEntries((await repo.listPropertiesByIds(portal.id, byProperty.map((p) => p.property_id))).map((r) => [r.id, r.slug])) : {};

  return (
    <div className="flex flex-col gap-5">
      <PanelHeader title="Estatísticas" description="Desempenho dos seus anúncios no período: audiência, contatos e leads por imóvel." crumbs={[{ name: "Estatísticas" }]} />

      <PeriodFilter
        action="/painel/estatisticas"
        start={start}
        end={end}
        shortcuts={[
          { label: "Este mês", start: startOfMonthISO(), end: today },
          { label: "Mês passado", start: startOfMonthISO(-1), end: endOfMonthISO(-1) },
          { label: "90 dias", start: daysAgoISO(90), end: today },
        ]}
      />

      <section aria-labelledby="titulo-periodo" className="flex flex-col gap-3">
        <h2 id="titulo-periodo" className="text-lg font-semibold">
          De {formatShortDate(start)} a {formatShortDate(end)}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <KpiTile label="Imóveis ativos" value={period.properties} icon={Building2} />
          <KpiTile label="Visualizações" value={period.views} icon={Eye} />
          <KpiTile label="Cliques telefone" value={period.phone_clicks} icon={Phone} />
          <KpiTile label="Cliques WhatsApp" value={period.whatsapp_clicks} icon={MessageSquare} />
          <KpiTile label="Mensagens" value={period.messages} icon={Inbox} />
          <KpiTile label="Encomendas" value={period.property_requests} icon={Search} />
          <KpiTile label="Total de leads" value={period.total_leads} icon={Users} detail="telefone + WhatsApp + mensagens + encomendas" className="bg-brand-soft/60" />
          <KpiTile label="Leads / visualização" value={`${fee.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`} icon={Percent} detail="conversão do período" />
        </div>
      </section>

      <section aria-labelledby="titulo-mensal" className="flex flex-col gap-3">
        <h2 id="titulo-mensal" className="text-lg font-semibold">
          Últimos 6 meses
        </h2>
        <BarChart data={monthly} />
      </section>

      <section aria-labelledby="titulo-por-imovel" className="flex flex-col gap-3">
        <h2 id="titulo-por-imovel" className="text-lg font-semibold">
          Por imóvel
        </h2>
        {byProperty.length === 0 ? (
          <EmptyState icon={BarChart3} title="Sem dados no período" description="Quando seus imóveis receberem visitas e contatos, o detalhamento aparece aqui." />
        ) : (
          <div className="card-elevated overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Imóvel</TableHead>
                  <TableHead className="text-right">Visualizações</TableHead>
                  <TableHead className="text-right">Telefone</TableHead>
                  <TableHead className="text-right">WhatsApp</TableHead>
                  <TableHead className="text-right">Mensagens</TableHead>
                  <TableHead className="text-right">Leads</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byProperty.map((p) => {
                  const leads = p.phone_clicks + p.whatsapp_clicks + p.messages;
                  const slug = slugsById[p.property_id];
                  return (
                    <TableRow key={p.property_id}>
                      <TableCell className="max-w-sm whitespace-normal">
                        {slug ? (
                          <a href={`/imovel/${slug}?preview=1`} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand hover:underline">
                            {p.title}
                          </a>
                        ) : (
                          <span className="font-medium">{p.title}</span>
                        )}
                        <p className="text-xs text-muted-foreground">Cód. {p.code}</p>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(p.views)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(p.phone_clicks)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(p.whatsapp_clicks)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(p.messages)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{formatNumber(leads)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
