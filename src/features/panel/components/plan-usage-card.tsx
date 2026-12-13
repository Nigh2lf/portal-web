import Link from "next/link";
import { ArrowUpRight, Building2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PlanUsage } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { percentage } from "../utils";

function Bar({ label, used, limit, icon: Icon }: { label: string; used: number; limit: number; icon: typeof Building2 }) {
  const pct = percentage(used, limit);
  const full = limit > 0 && used >= limit;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 font-medium">
          <Icon className="size-4 text-brand/70" aria-hidden /> {label}
        </span>
        <span className={cn("tabular-nums", full ? "font-semibold text-destructive" : "text-muted-foreground")}>
          {used} de {limit}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${used} de ${limit}`}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className={cn("h-full rounded-full transition-[width]", full ? "bg-destructive" : pct >= 80 ? "bg-warning" : "bg-brand")} style={{ width: `${limit ? pct : 0}%` }} />
      </div>
      {full && <p className="mt-1 text-xs text-destructive">Limite do plano atingido.</p>}
    </div>
  );
}

export function PlanUsageCard({ usage, className }: { usage: PlanUsage; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Seu plano</CardTitle>
        <CardDescription>{usage.plan.name}</CardDescription>
        <CardAction>
          <Button asChild variant="outline" size="sm">
            <Link href="/planos">
              Mudar de plano <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Bar label="Imóveis ativos" used={usage.properties_used} limit={usage.plan.properties} icon={Building2} />
        <Bar label="Destaques" used={usage.featured_used} limit={usage.plan.featured} icon={Star} />
        <p className="text-xs text-muted-foreground">Até {usage.plan.photos} fotos por imóvel.</p>
      </CardContent>
    </Card>
  );
}
