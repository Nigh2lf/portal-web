import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SearchFilters } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination";
import { searchLink } from "@/lib/search/filters";
import { cn } from "@/lib/utils";

interface Props {
  page: number;
  totalPages: number;
  filters: SearchFilters;
  /** Rota base (`/imoveis` ou `/imobiliarias/{slug}`). A página vai na URL. */
  base?: string;
  className?: string;
}

/** Calcula as páginas visíveis: 1 … (p-1) p (p+1) … N. `null` = reticências. */
function pageWindow(page: number, total: number): Array<number | null> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: Array<number | null> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) items.push(null);
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push(null);
  items.push(total);
  return items;
}

export function SearchPagination({ page, totalPages, filters, base = "/imoveis", className }: Props) {
  if (totalPages <= 1) return null;
  const href = (p: number) => searchLink({ ...filters, page: p }, base);
  const pages = pageWindow(page, totalPages);

  return (
    <Pagination className={cn("pt-2", className)} aria-label="Paginação dos resultados">
      <PaginationContent className="gap-1">
        <PaginationItem>
          <Button asChild variant="ghost" size="default" className={cn(page <= 1 && "pointer-events-none opacity-40")} aria-disabled={page <= 1}>
            <Link href={href(Math.max(1, page - 1))} rel="prev" aria-label="Página anterior" scroll>
              <ChevronLeft data-icon="inline-start" />
              <span className="hidden sm:inline">Anterior</span>
            </Link>
          </Button>
        </PaginationItem>
        {pages.map((p, i) =>
          p === null ? (
            <PaginationItem key={`e-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={p}>
              <Button asChild variant={p === page ? "default" : "ghost"} size="icon" className={cn(p === page && "pointer-events-none")}>
                <Link href={href(p)} aria-current={p === page ? "page" : undefined} aria-label={`Página ${p}`} scroll>
                  {p}
                </Link>
              </Button>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <Button asChild variant="ghost" size="default" className={cn(page >= totalPages && "pointer-events-none opacity-40")} aria-disabled={page >= totalPages}>
            <Link href={href(Math.min(totalPages, page + 1))} rel="next" aria-label="Próxima página" scroll>
              <span className="hidden sm:inline">Próxima</span>
              <ChevronRight data-icon="inline-end" />
            </Link>
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
