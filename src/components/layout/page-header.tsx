import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./container";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  href?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

/** Faixa de título das páginas internas (substitui `TituloPagina()` do legado). */
export function PageHeader({ title, subtitle, crumbs = [], actions, className, compact }: Props) {
  return (
    <section className={cn("border-b bg-gradient-to-br from-brand-soft/80 via-background to-background", className)}>
      <Container className={cn("py-8 sm:py-10", compact && "py-5 sm:py-6")}>
        {crumbs.length > 0 && (
          <nav aria-label="Navegação estrutural" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground">
                  Início
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={`${c.name}-${i}`} className="flex items-center gap-1">
                  <ChevronRight className="size-3.5" aria-hidden />
                  {c.href ? (
                    <Link href={c.href} className="hover:text-foreground">
                      {c.name}
                    </Link>
                  ) : (
                    <span className="text-foreground" aria-current="page">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className={cn("text-3xl font-bold text-brand sm:text-4xl", compact && "text-2xl sm:text-3xl")}>{title}</h1>
            {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
        </div>
      </Container>
    </section>
  );
}
