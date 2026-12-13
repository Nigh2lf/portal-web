import Link from "next/link";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Plan } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { PLAN_RESOURCES, planPrice } from "../lib/resources";

export function ComparisonTable({ plans }: { plans: Plan[] }) {
  return (
    <div className="card-elevated overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="w-[260px] py-4 text-base font-semibold text-foreground">Detalhes</TableHead>
            {plans.map((p) => {
              const price = planPrice(p);
              return (
                <TableHead key={p.id} className={cn("py-4 text-center", p.recommended && "bg-brand-soft/60")}>
                  <div className="font-heading text-base font-bold text-foreground">{p.name}</div>
                  <div className="text-sm text-brand">
                    <span className="font-semibold">{price.principal}</span>
                    {price.suffix}
                  </div>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {PLAN_RESOURCES.map((r) => (
            <TableRow key={r.key}>
              <TableCell className="py-3.5">
                <div className="font-medium">{r.label}</div>
                <div className="text-xs text-muted-foreground">{r.description}</div>
              </TableCell>
              {plans.map((p) => {
                const v = r.value(p);
                return (
                  <TableCell key={p.id} className={cn("py-3.5 text-center", p.recommended && "bg-brand-soft/30")}>
                    {typeof v === "string" ? (
                      <span className="font-semibold">{v}</span>
                    ) : v ? (
                      <Check className="mx-auto size-5 text-success" aria-label="Incluído" />
                    ) : (
                      <X className="mx-auto size-5 text-muted-foreground/60" aria-label="Não incluído" />
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
          <TableRow className="hover:bg-transparent">
            <TableCell />
            {plans.map((p) => (
              <TableCell key={p.id} className={cn("py-4 text-center", p.recommended && "bg-brand-soft/30")}>
                <Button asChild size="sm" variant={p.recommended ? "default" : "outline"}>
                  <Link href={p.monthly_price === null ? "/contato?assunto=Planos%20e%20pagamento" : `/cadastro?plano=${p.slug}`}>{p.monthly_price === null ? "Consultar" : "Assinar"}</Link>
                </Button>
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
