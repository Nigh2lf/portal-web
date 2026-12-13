import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  totalPages: number;
  /** Gera a URL de uma página (ex.: `(p) => p === 1 ? "/blog" : \`/blog?pagina=${p}\``). */
  href: (page: number) => string;
  className?: string;
}

function visiblePages(current: number, total: number): Array<number | "..."> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...set].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const output: Array<number | "..."> = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i]!;
    if (i > 0 && p - sorted[i - 1]! > 1) output.push("...");
    output.push(p);
  }
  return output;
}

export function SearchPagination({ page, totalPages, href, className }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Paginação" className={cn("flex items-center justify-center gap-1", className)}>
      <Button asChild variant="outline" size="sm" className={cn(page <= 1 && "pointer-events-none opacity-50")} aria-disabled={page <= 1}>
        <Link href={href(Math.max(1, page - 1))} rel="prev">
          <ChevronLeft data-icon="inline-start" />
          Anterior
        </Link>
      </Button>
      <ul className="mx-1 hidden items-center gap-1 sm:flex">
        {visiblePages(page, totalPages).map((p, i) =>
          p === "..." ? (
            <li key={`e-${i}`} className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={p}>
              <Button asChild variant={p === page ? "default" : "ghost"} size="icon-sm" aria-current={p === page ? "page" : undefined}>
                <Link href={href(p)}>{p}</Link>
              </Button>
            </li>
          ),
        )}
      </ul>
      <span className="mx-2 text-sm text-muted-foreground sm:hidden">
        {page} / {totalPages}
      </span>
      <Button asChild variant="outline" size="sm" className={cn(page >= totalPages && "pointer-events-none opacity-50")} aria-disabled={page >= totalPages}>
        <Link href={href(Math.min(totalPages, page + 1))} rel="next">
          Próxima
          <ChevronRight data-icon="inline-end" />
        </Link>
      </Button>
    </nav>
  );
}
