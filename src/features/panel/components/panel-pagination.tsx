import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Paginated } from "@/lib/api/types";

interface Props {
  data: Pick<Paginated<unknown>, "page" | "total_pages" | "total" | "per_page">;
  /** Monta o href de uma página mantendo os outros filtros. */
  hrefFor: (page: number) => string;
  itemsLabel?: string;
}

export function PanelPagination({ data, hrefFor, itemsLabel = "registros" }: Props) {
  const { page, total_pages, total, per_page: by_page } = data;
  if (total === 0) return null;
  const start = (page - 1) * by_page + 1;
  const end = Math.min(total, page * by_page);
  return (
    <nav aria-label="Paginação" className="flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
      <p className="text-muted-foreground">
        Exibindo <span className="font-medium text-foreground">{start}</span>–<span className="font-medium text-foreground">{end}</span> de{" "}
        <span className="font-medium text-foreground">{total}</span> {itemsLabel}
      </p>
      {total_pages > 1 && (
        <div className="flex items-center gap-2">
          {page > 1 ? (
            <Button asChild variant="outline" size="sm">
              <Link href={hrefFor(page - 1)} rel="prev">
                <ChevronLeft data-icon="inline-start" /> Anterior
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              <ChevronLeft data-icon="inline-start" /> Anterior
            </Button>
          )}
          <span className="px-1 tabular-nums text-muted-foreground">
            Página {page} de {total_pages}
          </span>
          {page < total_pages ? (
            <Button asChild variant="outline" size="sm">
              <Link href={hrefFor(page + 1)} rel="next">
                Próxima <ChevronRight data-icon="inline-end" />
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Próxima <ChevronRight data-icon="inline-end" />
            </Button>
          )}
        </div>
      )}
    </nav>
  );
}
