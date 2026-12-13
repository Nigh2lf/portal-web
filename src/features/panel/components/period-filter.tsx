import Link from "next/link";
import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface PeriodShortcut {
  label: string;
  start: string;
  end: string;
}

interface Props {
  action: string;
  start: string;
  end: string;
  shortcuts?: PeriodShortcut[];
  /** Conteúdo extra à direita (ex.: botão exportar). */
  extra?: React.ReactNode;
  /** Campos ocultos a manter na URL. */
  hidden?: Record<string, string | undefined>;
}

/** Filtro de período por GET (funciona sem JS); atalhos como links. */
export function PeriodFilter({ action, start, end, shortcuts = [], extra, hidden = {} }: Props) {
  return (
    <div className="card-elevated flex flex-col gap-3 p-4">
      <form method="get" action={action} className="flex flex-wrap items-end gap-3">
        {Object.entries(hidden).map(([k, v]) => v !== undefined && <input key={k} type="hidden" name={k} value={v} />)}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="inicio">Data inicial</Label>
          <Input id="inicio" name="inicio" type="date" defaultValue={start} max={end} className="w-40" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fim">Data final</Label>
          <Input id="fim" name="fim" type="date" defaultValue={end} min={start} className="w-40" required />
        </div>
        <Button type="submit" variant="secondary" className="h-8" size="sm">
          <CalendarRange data-icon="inline-start" /> Aplicar
        </Button>
        {extra && <div className="ml-auto flex items-end gap-2">{extra}</div>}
      </form>
      {shortcuts.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Períodos rápidos">
          {shortcuts.map((a) => {
            const active = a.start === start && a.end === end;
            const q = new URLSearchParams({ ...Object.fromEntries(Object.entries(hidden).filter(([, v]) => v !== undefined) as [string, string][]), start: a.start, end: a.end });
            return (
              <Link
                key={a.label}
                href={`${action}?${q.toString()}`}
                aria-current={active ? "true" : undefined}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors", active ? "border-brand bg-brand text-brand-foreground" : "hover:bg-muted")}
              >
                {a.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
