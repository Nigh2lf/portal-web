import Link from "next/link";
import { Check, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { PLAN_DESCRIPTIONS, PLAN_RESOURCES, planPrice } from "../lib/resources";

interface Props {
  plan: Plan;
  compact?: boolean;
  className?: string;
}

export function PlanCard({ plan, compact = false, className }: Props) {
  const price = planPrice(plan);
  const recommended = plan.recommended;
  const signupHref = `/cadastro?plano=${plan.slug}`;

  return (
    <article
      className={cn(
        "card-elevated card-elevated-hover relative flex h-full flex-col p-6",
        recommended && "ring-2 ring-brand",
        className,
      )}
      aria-label={plan.name}
    >
      {recommended && (
        <Badge className="absolute -top-3 left-6 bg-highlight text-foreground shadow-sm">
          <Sparkles className="size-3" aria-hidden />
          Mais escolhido
        </Badge>
      )}
      <header>
        <h3 className="text-xl font-bold">{plan.name}</h3>
        <p className="mt-1 min-h-10 text-sm text-muted-foreground">{PLAN_DESCRIPTIONS[plan.slug] ?? ""}</p>
        <p className="mt-4 flex items-baseline gap-1">
          <span className="font-heading text-3xl font-extrabold text-brand sm:text-4xl">{price.principal}</span>
          {price.suffix && <span className="text-sm text-muted-foreground">{price.suffix}</span>}
        </p>
      </header>

      <ul className={cn("mt-6 space-y-2.5 text-sm", compact && "space-y-2")}>
        {PLAN_RESOURCES.map((r) => {
          const v = r.value(plan);
          const active = v !== false;
          return (
            <li key={r.key} className={cn("flex items-start gap-2.5", !active && "text-muted-foreground/70")}>
              {active ? (
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                  <Check className="size-3.5" aria-hidden />
                </span>
              ) : (
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <X className="size-3.5" aria-hidden />
                </span>
              )}
              <span>
                {typeof v === "string" ? (
                  <>
                    <strong className="font-semibold">{v}</strong> {r.label.toLowerCase()}
                  </>
                ) : (
                  r.label
                )}
                <span className="sr-only">{active ? " (incluído)" : " (não incluído)"}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-6">
        <Button asChild size="lg" className={cn("w-full", recommended ? "bg-cta text-cta-foreground hover:bg-cta/90" : "")} variant={recommended ? "default" : "outline"}>
          <Link href={plan.monthly_price === null ? "/contato?assunto=Planos%20e%20pagamento" : signupHref}>
            {plan.monthly_price === null ? "Falar com a equipe" : plan.monthly_price === 0 ? "Anunciar grátis" : "Assinar"}
          </Link>
        </Button>
      </div>
    </article>
  );
}
