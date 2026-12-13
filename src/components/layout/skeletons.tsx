import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Cabeçalho de página (breadcrumb, título e subtítulo) enquanto carrega. */
export function PageHeaderSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <section className="from-brand-soft/80 via-background to-background border-b bg-gradient-to-br">
      <Container className={compact ? "py-5 sm:py-6" : "py-8 sm:py-12"}>
        <Skeleton className="mb-3 h-4 w-40" />
        <Skeleton className="h-8 w-80 max-w-full sm:h-10" />
        <Skeleton className="mt-3 h-4 w-[32rem] max-w-full" />
      </Container>
    </section>
  );
}

/** Grade de cartões genéricos (imobiliárias, posts). */
export function CardsSkeleton({
  quantity = 6,
  height = "h-48",
  columns = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  quantity?: number;
  height?: string;
  columns?: string;
}) {
  return (
    <div className={`grid gap-6 ${columns}`}>
      {Array.from({ length: quantity }, (_, i) => (
        <Skeleton key={i} className={`${height} rounded-xl`} />
      ))}
    </div>
  );
}

/** Página genérica: cabeçalho e blocos de conteúdo. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando página">
      <PageHeaderSkeleton />
      <Container className="space-y-4 py-10 sm:py-14">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-4 w-full" style={{ maxWidth: `${92 - i * 9}%` }} />
        ))}
        <div className="pt-6">
          <CardsSkeleton quantity={3} />
        </div>
      </Container>
    </div>
  );
}
