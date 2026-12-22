import type { Metadata } from "next";
import Link from "next/link";
import { Gift, Info } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PlansFaq } from "@/features/plans/components/plans-faq";
import { PlanCard } from "@/features/plans/components/plan-card";
import { ComparisonTable } from "@/features/plans/components/comparison-table";
import { PLANS_NOTE } from "@/features/plans/lib/resources";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace } from "@/lib/tenant/place";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Planos para anunciar",
    description: `Planos para imobiliárias e corretores anunciarem no ${portal.name}: anúncios, fotos, destaques, hotsite e encomendas. Proprietário anuncia grátis.`,
    path: "/planos",
  });
}

export default async function PlansPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const plans = await repo.listPlans();
  const main = plans.filter((p) => !p.owner_only).sort((a, b) => (a.monthly_price ?? Number.MAX_SAFE_INTEGER) - (b.monthly_price ?? Number.MAX_SAFE_INTEGER));
  const free = plans.find((p) => p.owner_only);

  return (
    <>
      <PageHeader
        title="Nossos planos"
        subtitle={`Escolha o plano ideal para divulgar seus imóveis ${inPlace(portal, " e região")}. Sem fidelidade, cancele quando quiser.`}
        crumbs={[{ name: "Planos" }]}
      />

      <Container className="py-10 sm:py-14">
        <ul className="grid gap-6 pt-3 sm:grid-cols-2 xl:grid-cols-4">
          {main.map((p) => (
            <li key={p.id}>
              <PlanCard plan={p} />
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {PLANS_NOTE}
        </p>

        {free && (
          <section className="mt-12 flex flex-col items-start gap-5 rounded-2xl bg-brand-soft/70 p-6 sm:flex-row sm:items-center sm:p-8" aria-labelledby="proprietario-gratis">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
              <Gift className="size-6" aria-hidden />
            </span>
            <div className="flex-1">
              <h2 id="proprietario-gratis" className="text-xl font-bold text-brand">
                Proprietário anuncia grátis
              </h2>
              <p className="mt-1 text-sm text-foreground/80">
                É dono do imóvel? Publique {free.properties === 1 ? "1 anúncio" : `${free.properties} anúncios`} com até {free.photos} fotos sem pagar nada e receba contatos direto de interessados.
              </p>
            </div>
            <Button asChild size="lg" className="bg-cta text-cta-foreground hover:bg-cta/90">
              <Link href="/cadastro">Anunciar grátis</Link>
            </Button>
          </section>
        )}
      </Container>

      <section className="hidden border-y bg-muted/30 lg:block" aria-labelledby="comparar">
        <Container className="py-14">
          <h2 id="comparar" className="text-2xl font-bold">
            Compare os planos
          </h2>
          <p className="mt-1 mb-6 text-muted-foreground">Todos os recursos, lado a lado.</p>
          <ComparisonTable plans={main} />
        </Container>
      </section>

      <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-2xl font-bold">Perguntas frequentes</h2>
          <p className="mt-2 text-muted-foreground">Ainda com dúvidas? Fale com a nossa equipe comercial.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/contato?assunto=Planos%20e%20pagamento">Fale conosco</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/anunciar">Saiba mais sobre anunciar</Link>
            </Button>
          </div>
        </div>
        <PlansFaq portalName={portal.name} />
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Planos", href: "/planos" }])} />
    </>
  );
}
