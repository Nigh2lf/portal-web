import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CircleCheck, Eye, Inbox, MessageSquare, PartyPopper, Phone, Plus, Search, UserRound } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { formatMonthYear } from "@/lib/utils/format";
import { KpiTile } from "@/features/panel/components/kpi-tile";
import { RecentLeads } from "@/features/panel/components/recent-leads";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { MonthPicker } from "@/features/panel/components/month-picker";
import { TrackSignUp } from "@/features/panel/components/track-sign-up";
import { PlanUsageCard } from "@/features/panel/components/plan-usage-card";
import { first, type SearchParamsLike } from "@/features/panel/utils";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Painel do anunciante", noindex: true, path: "/painel" });
}

export default async function PanelPage({ searchParams }: { searchParams: Promise<SearchParamsLike> }) {
  const session = await requireSession("/painel");
  const sp = await searchParams;
  const repo = await getRepository();

  const [usage, monthly, leads] = await Promise.all([
    repo.getPlanUsage(session.advertiser_id),
    repo.getMonthlyStatistics(session.advertiser_id, 3),
    repo.listMessages(session.advertiser_id, { page: 1, per_page: 5 }),
  ]);

  const months = monthly.map((m) => m.year_month);
  const monthParam = first(sp.mes);
  const currentMonth = monthParam && months.includes(monthParam) ? monthParam : (months[0] ?? "");
  const stats = monthly.find((m) => m.year_month === currentMonth) ?? monthly[0];
  const welcome = first(sp.bemvindo) === "1";
  const firstName = session.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader
        title={`Olá, ${firstName}`}
        description="Acompanhe o desempenho dos seus anúncios e gerencie sua conta."
        actions={
          !session.auto_import && (
            <Button asChild className="bg-cta text-cta-foreground hover:bg-cta/90">
              <Link href="/painel/imoveis/novo">
                <Plus data-icon="inline-start" /> Novo imóvel
              </Link>
            </Button>
          )
        }
      />

      {welcome && <TrackSignUp advertiserType={session.type} />}
      {welcome && (
        <Alert className="border-success/30 bg-success/10">
          <PartyPopper className="text-success" />
          <AlertTitle>Bem-vindo ao painel do anunciante!</AlertTitle>
          <AlertDescription>
            Seu cadastro foi concluído com sucesso.{" "}
            {session.auto_import ? "Seus imóveis serão importados automaticamente pelo XML." : "Comece cadastrando seu primeiro imóvel e adicionando fotos."}
          </AlertDescription>
        </Alert>
      )}

      {session.auto_import && (
        <Alert>
          <CircleCheck />
          <AlertTitle>Integração XML ativa</AlertTitle>
          <AlertDescription>
            Seus imóveis são atualizados automaticamente pela integração XML.{" "}
            <Link href="/painel/importacao" className="font-medium">
              Ver relatório de importação
            </Link>
          </AlertDescription>
        </Alert>
      )}

      <section aria-labelledby="titulo-estatisticas" className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="titulo-estatisticas" className="text-lg font-semibold">
            Desempenho em <span className="capitalize">{stats ? formatMonthYear(stats.year_month) : "--"}</span>
          </h2>
          {months.length > 0 && <MonthPicker months={months} current={currentMonth} />}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <KpiTile label="Visualizações" value={stats?.views ?? 0} icon={Eye} />
          <KpiTile label="Cliques telefone" value={stats?.phone_clicks ?? 0} icon={Phone} />
          <KpiTile label="Cliques WhatsApp" value={stats?.whatsapp_clicks ?? 0} icon={MessageSquare} />
          <KpiTile label="Mensagens" value={stats?.messages ?? 0} icon={Inbox} />
          <KpiTile label="Encomendas" value={stats?.property_requests ?? 0} icon={Search} detail={`${stats?.properties ?? 0} imóveis ativos`} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <RecentLeads messages={leads.results} />
        </div>
        <div className="flex flex-col gap-6">
          <PlanUsageCard usage={usage} />
          <Card>
            <CardHeader>
              <CardTitle>Ações rápidas</CardTitle>
              <CardDescription>Atalhos para o dia a dia.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {!session.auto_import && (
                <>
                  <Button asChild variant="outline" className="justify-start">
                    <Link href="/painel/imoveis/novo">
                      <Plus data-icon="inline-start" /> Cadastrar novo imóvel
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="justify-start">
                    <Link href="/painel/imoveis">
                      <Building2 data-icon="inline-start" /> Gerenciar meus imóveis
                    </Link>
                  </Button>
                </>
              )}
              <Button asChild variant="outline" className="justify-start">
                <Link href="/painel/ofertas">
                  <Inbox data-icon="inline-start" /> Ver ofertas recebidas
                </Link>
              </Button>
              {!session.auto_import && (
                <Button asChild variant="outline" className="justify-start">
                  <Link href="/painel/perfil">
                    <UserRound data-icon="inline-start" /> Editar meu cadastro
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
