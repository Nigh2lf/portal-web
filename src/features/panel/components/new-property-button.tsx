import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { PlanUsage } from "@/lib/api/types";

/** Botão "Novo imóvel"; desabilitado (com explicação) quando a cota do plano foi atingida. */
export function NewPropertyButton({ usage, className }: { usage: PlanUsage; className?: string }) {
  const limitReached = usage.properties_used >= usage.plan.properties;
  if (!limitReached) {
    return (
      <Button asChild className={`bg-cta text-cta-foreground hover:bg-cta/90 ${className ?? ""}`}>
        <Link href="/painel/imoveis/novo">
          <Plus data-icon="inline-start" /> Novo imóvel
        </Link>
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={`inline-flex ${className ?? ""}`} aria-describedby="dica-limite-imoveis">
          <Button disabled className="pointer-events-none">
            <Plus data-icon="inline-start" /> Novo imóvel
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent id="dica-limite-imoveis" side="bottom">
        Você atingiu o limite de {usage.plan.properties} {usage.plan.properties === 1 ? "imóvel ativo" : "imóveis ativos"} do {usage.plan.name}. Desative um imóvel ou mude de plano.
      </TooltipContent>
    </Tooltip>
  );
}
