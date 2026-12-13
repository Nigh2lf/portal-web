import Link from "next/link";
import { formatMonthYear } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  months: string[]; // "YYYY-MM", do mais recente ao mais antigo
  current: string;
  base?: string;
}

/** Chips de seleção de mês (navegação por URL, sem JS). */
export function MonthPicker({ months, current, base = "/painel" }: Props) {
  return (
    <div role="group" aria-label="Mês das estatísticas" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
      {months.map((m) => {
        const active = m === current;
        return (
          <Link
            key={m}
            href={`${base}?mes=${m}`}
            scroll={false}
            aria-current={active ? "true" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {formatMonthYear(m)}
          </Link>
        );
      })}
    </div>
  );
}
