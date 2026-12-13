import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AdvertisingPriceTable } from "@/lib/api/types";
import { formatCurrency } from "@/lib/utils/format";

export function AdvertisingPricesTable({ items }: { items: AdvertisingPriceTable[] }) {
  return (
    <>
      {/* Desktop */}
      <div className="card-elevated hidden overflow-hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-[90px]">Código</TableHead>
              <TableHead>Página</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Tamanho</TableHead>
              <TableHead>Observação</TableHead>
              <TableHead className="text-right">Valor / mês</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((i) => (
              <TableRow key={i.code}>
                <TableCell className="font-mono text-xs font-semibold text-brand">{i.code}</TableCell>
                <TableCell className="font-medium">{i.page}</TableCell>
                <TableCell>{i.type}</TableCell>
                <TableCell className="tabular-nums">{i.size.replace("x", " × ")} px</TableCell>
                <TableCell className="text-muted-foreground">{i.note || "—"}</TableCell>
                <TableCell className="text-right font-semibold">{formatCurrency(i.monthly_price, true)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {/* Mobile */}
      <ul className="grid gap-3 md:hidden">
        {items.map((i) => (
          <li key={i.code} className="card-elevated p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold text-brand">{i.code}</p>
                <p className="font-semibold">
                  {i.page} · {i.type}
                </p>
              </div>
              <p className="font-heading text-lg font-bold">{formatCurrency(i.monthly_price, true)}</p>
            </div>
            <dl className="mt-2 text-sm text-muted-foreground">
              <div className="flex gap-2">
                <dt className="font-medium">Tamanho:</dt>
                <dd>{i.size.replace("x", " × ")} px</dd>
              </div>
              {i.note && (
                <div className="flex gap-2">
                  <dt className="font-medium">Obs.:</dt>
                  <dd>{i.note}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
