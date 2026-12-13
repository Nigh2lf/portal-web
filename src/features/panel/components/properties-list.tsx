import Link from "next/link";
import { Eye } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Property } from "@/lib/api/types";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils/format";
import { PropertyImage } from "./property-image";
import { PropertyActions } from "./property-actions";
import { FeaturedBadge, StatusBadge } from "./status-badge";

function Prices({ i }: { i: Property }) {
  const items = [
    i.sale_price ? { r: "Venda", v: formatCurrency(i.sale_price) } : null,
    i.rent_price ? { r: "Aluguel", v: `${formatCurrency(i.rent_price)}/mês` } : null,
    i.seasonal_price ? { r: "Temporada", v: `${formatCurrency(i.seasonal_price)}/dia` } : null,
  ].filter((x): x is { r: string; v: string } => Boolean(x));
  if (items.length === 0) return <span className="text-muted-foreground">Sob consulta</span>;
  return (
    <ul className="flex flex-col gap-0.5 text-sm">
      {items.map((p) => (
        <li key={p.r} className="whitespace-nowrap">
          <span className="text-xs text-muted-foreground">{p.r}: </span>
          <span className="font-medium tabular-nums">{p.v}</span>
        </li>
      ))}
    </ul>
  );
}

export function PropertiesList({ properties }: { properties: Property[] }) {
  return (
    <>
      {/* Tabela (md+) */}
      <div className="card-elevated hidden overflow-hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-24">Foto</TableHead>
              <TableHead>Imóvel</TableHead>
              <TableHead>Preços</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Visualizações</TableHead>
              <TableHead>Atualizado</TableHead>
              <TableHead className="w-12 text-right">
                <span className="sr-only">Ações</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <Link href={`/painel/imoveis/${i.id}/fotos`} aria-label={`Fotos do imóvel ${i.code}`}>
                    <PropertyImage src={i.main_photo_url} alt="" className="h-14 w-20 rounded-md" sizes="80px" />
                  </Link>
                </TableCell>
                <TableCell className="max-w-xs whitespace-normal">
                  <Link href={`/painel/imoveis/${i.id}/editar`} className="font-medium hover:text-brand hover:underline">
                    {i.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Cód. <span className="font-medium text-foreground">{i.code}</span> · {i.type_name} · {i.photos.length} {i.photos.length === 1 ? "foto" : "fotos"}
                  </p>
                </TableCell>
                <TableCell>
                  <Prices i={i} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge property={i} />
                    {i.ad_type !== "normal" && <FeaturedBadge type={i.ad_type} />}
                  </div>
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(i.views)}</TableCell>
                <TableCell className="text-muted-foreground">
                  <time dateTime={i.updated_at}>{formatDate(i.updated_at)}</time>
                </TableCell>
                <TableCell className="text-right">
                  <PropertyActions property={i} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Cards (mobile) */}
      <ul className="flex flex-col gap-3 md:hidden">
        {properties.map((i) => (
          <li key={i.id} className="card-elevated flex gap-3 p-3">
            <Link href={`/painel/imoveis/${i.id}/fotos`} aria-label={`Fotos do imóvel ${i.code}`} className="shrink-0">
              <PropertyImage src={i.main_photo_url} alt="" className="h-20 w-24 rounded-md" sizes="96px" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Cód. {i.code}</p>
                  <Link href={`/painel/imoveis/${i.id}/editar`} className="line-clamp-2 text-sm font-medium hover:text-brand">
                    {i.title}
                  </Link>
                </div>
                <PropertyActions property={i} />
              </div>
              <div className="mt-1.5">
                <Prices i={i} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <StatusBadge property={i} />
                {i.ad_type !== "normal" && <FeaturedBadge type={i.ad_type} />}
                <span className="ml-auto inline-flex items-center gap-1 tabular-nums">
                  <Eye className="size-3.5" aria-hidden /> {formatNumber(i.views)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
