import type { LucideIcon } from "lucide-react";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  detail?: string;
  className?: string;
}

/** Tile de indicador: número em destaque, rótulo em texto secundário. */
export function KpiTile({ label, value, icon: Icon, detail, className }: Props) {
  return (
    <div className={cn("card-elevated flex flex-col gap-1 p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</span>
        {Icon && <Icon className="size-4 text-brand/70" aria-hidden />}
      </div>
      <span className="font-heading text-2xl font-bold tabular-nums text-foreground sm:text-3xl">{typeof value === "number" ? formatNumber(value) : value}</span>
      {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
    </div>
  );
}
