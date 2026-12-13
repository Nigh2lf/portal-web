import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CircleAlert, CircleCheck, Clock, FileCode2, FileDown, Link2, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { EmptyState } from "@/features/panel/components/empty-state";
import { KpiTile } from "@/features/panel/components/kpi-tile";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { formatDateTime } from "@/features/panel/utils";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Importação XML", noindex: true, path: "/painel/importacao" });
}

export default async function ImportPage() {
  const session = await requireSession("/painel/importacao");
  const repo = await getRepository();
  const report = await repo.getImportReport(session.advertiser_id);

  if (!report) {
    return (
      <div className="flex flex-col gap-6">
        <PanelHeader title="Importação XML" description="Integre o sistema da sua imobiliária ao portal e mantenha os anúncios sincronizados automaticamente." crumbs={[{ name: "Importação XML" }]} />
        <EmptyState
          icon={FileCode2}
          title="Sua conta ainda não tem integração XML"
          description="Com a integração, os imóveis do seu sistema são importados e atualizados automaticamente, sem cadastro manual. Veja o padrão aceito e como solicitar a ativação."
          action={
            <Button asChild>
              <Link href="/integracao-xml">
                Conhecer a integração XML <ArrowUpRight data-icon="inline-end" />
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const invalidTotal = report.invalid.length;

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader title="Importação XML" description="Resultado da última leitura do seu arquivo XML." crumbs={[{ name: "Importação XML" }]} />

      <Alert>
        <Clock />
        <AlertTitle>A importação roda automaticamente</AlertTitle>
        <AlertDescription>
          O portal lê seu XML periodicamente e aplica as diferenças: novos imóveis entram, alterados são atualizados e removidos saem do site. Não é necessária nenhuma ação sua; corrija os itens inválidos no seu sistema e eles entrarão na próxima leitura.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiTile label="Imóveis no XML" value={report.total_xml} icon={FileDown} />
        <KpiTile label="Válidos" value={report.valid} icon={CircleCheck} detail="publicados no portal" />
        <KpiTile label="Inválidos" value={invalidTotal} icon={CircleAlert} detail={invalidTotal ? "exigem correção" : "nenhum problema"} className={invalidTotal ? "ring-1 ring-destructive/30" : undefined} />
        <KpiTile label="Última importação" value={report.last_import ? formatDateTime(report.last_import) : "--"} icon={Clock} className="[&>span:nth-child(2)]:text-lg" />
      </div>

      <Card size="sm">
        <CardContent className="flex flex-wrap items-center gap-2 text-sm">
          <Link2 className="size-4 text-muted-foreground" aria-hidden />
          <span className="text-muted-foreground">URL do XML:</span>
          <a href={report.url_xml} target="_blank" rel="noopener noreferrer" className="truncate font-medium text-brand hover:underline">
            {report.url_xml}
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Imóveis inválidos</CardTitle>
          <CardDescription>
            Imóveis presentes no XML que não puderam ser publicados e o motivo.{" "}
            <Link href="/integracao-xml#valores-aceitos" className="text-brand underline underline-offset-4">
              Consulte o padrão das informações
            </Link>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invalidTotal === 0 ? (
            <p className="flex items-center gap-2 text-sm text-success">
              <CircleCheck className="size-4" aria-hidden /> Todos os imóveis do XML foram importados.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-40">Código do imóvel</TableHead>
                  <TableHead>Problema</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.invalid.map((i) => (
                  <TableRow key={i.code}>
                    <TableCell className="font-medium">{i.code}</TableCell>
                    <TableCell className="whitespace-normal">{i.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {report.errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Avisos da importação</CardTitle>
            <CardDescription>Ocorrências registradas durante as últimas leituras.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {report.errors.map((e, k) => (
                <li key={`${e.data}-${k}`} className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                  <div>
                    <time dateTime={e.data} className="text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(e.data)}
                    </time>
                    <p>{e.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
