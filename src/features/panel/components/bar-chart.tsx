import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { MonthlyStatistic } from "@/lib/api/types";
import { formatMonthYear, formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { formatShortMonth } from "../utils";

interface Series {
  key: keyof Omit<MonthlyStatistic, "year_month">;
  title: string;
  description: string;
}

const SERIES: Series[] = [
  { key: "views", title: "Visualizações por mês", description: "Quantas vezes seus anúncios foram abertos." },
  { key: "messages", title: "Mensagens por mês", description: "Contatos enviados pelo formulário dos anúncios." },
];

function Bars({ data, series }: { data: MonthlyStatistic[]; series: Series }) {
  const values = data.map((d) => d[series.key]);
  const max = Math.max(1, ...values);
  const last = data.length - 1;
  return (
    <figure className="card-elevated flex flex-col gap-3 p-4">
      <figcaption>
        <h3 className="text-sm font-semibold">{series.title}</h3>
        <p className="text-xs text-muted-foreground">{series.description}</p>
      </figcaption>
      <ol className="flex h-40 items-end gap-2 border-b" aria-label={series.title}>
        {data.map((d, idx) => {
          const v = d[series.key];
          const alt = Math.max(v > 0 ? 3 : 1, Math.round((v / max) * 100));
          const featured = idx === last;
          return (
            <li key={d.year_month} className="flex h-full flex-1 flex-col items-center justify-end gap-1" aria-label={`${formatMonthYear(d.year_month)}: ${formatNumber(v)}`}>
              <span className={cn("text-xs tabular-nums", featured ? "font-semibold text-foreground" : "text-muted-foreground")} aria-hidden>
                {formatNumber(v)}
              </span>
              <div className="flex w-full justify-center px-1" style={{ height: `${alt}%` }}>
                <div className={cn("w-full max-w-10 rounded-t-[4px] transition-[height]", featured ? "bg-brand" : "bg-brand/55")} title={`${formatMonthYear(d.year_month)}: ${formatNumber(v)}`} />
              </div>
            </li>
          );
        })}
      </ol>
      <ol className="flex gap-2" aria-hidden>
        {data.map((d) => (
          <li key={d.year_month} className="flex-1 text-center text-[11px] text-muted-foreground capitalize">
            {formatShortMonth(d.year_month)}
          </li>
        ))}
      </ol>
    </figure>
  );
}

/**
 * Comparativo mensal como barras em CSS (sem biblioteca de gráficos), uma
 * série por figura, com tabela equivalente para leitores de tela e impressão.
 */
export function BarChart({ data }: { data: MonthlyStatistic[] }) {
  const chronological = [...data].sort((a, b) => a.year_month.localeCompare(b.year_month));
  if (chronological.length === 0) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        {SERIES.map((s) => (
          <Bars key={s.key} data={chronological} series={s} />
        ))}
      </div>
      <details className="card-elevated group p-4">
        <summary className="cursor-pointer text-sm font-medium select-none">Ver dados mensais em tabela</summary>
        <div className="mt-3">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mês</TableHead>
                <TableHead className="text-right">Imóveis</TableHead>
                <TableHead className="text-right">Visualizações</TableHead>
                <TableHead className="text-right">Telefone</TableHead>
                <TableHead className="text-right">WhatsApp</TableHead>
                <TableHead className="text-right">Mensagens</TableHead>
                <TableHead className="text-right">Encomendas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chronological.map((d) => (
                <TableRow key={d.year_month}>
                  <TableCell className="capitalize">{formatMonthYear(d.year_month)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.properties)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.views)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.phone_clicks)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.whatsapp_clicks)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.messages)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(d.property_requests)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </details>
    </div>
  );
}
