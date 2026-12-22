import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Megaphone, MousePointerClick, Target } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AdvertisingPricesTable } from "@/features/advertising/components/advertising-price-table";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace } from "@/lib/tenant/place";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Publicidade",
    description: `Anuncie sua marca no ${portal.name}: banners na home, na lista e no detalhe dos imóveis. Tabela de preços e formatos.`,
    path: "/publicidade",
  });
}

const advantages = [
  { icon: Target, title: "Público segmentado", text: "Pessoas comprando, vendendo ou alugando imóveis na região." },
  { icon: MousePointerClick, title: "Cliques medidos", text: "Cada clique no banner é registrado e redirecionado para o seu site." },
  { icon: BarChart3, title: "Relatório mensal", text: "Você recebe o desempenho da campanha todo mês." },
];

export default async function AdvertisingPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const table = await repo.getAdvertisingPriceTable();

  return (
    <>
      <PageHeader
        title="Publicidade"
        subtitle={`Coloque sua marca diante de quem está decidindo onde morar ${inPlace(portal)}.`}
        crumbs={[{ name: "Publicidade" }]}
        actions={
          <Button asChild>
            <Link href="/contato?assunto=Publicidade%20no%20portal">
              <Megaphone data-icon="inline-start" />
              Solicitar proposta
            </Link>
          </Button>
        }
      />
      <Container className="py-10 sm:py-14">
        <ul className="grid gap-5 sm:grid-cols-3">
          {advantages.map((v) => (
            <li key={v.title} className="card-elevated p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <v.icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 font-semibold">{v.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{v.text}</p>
            </li>
          ))}
        </ul>

        <section className="mt-14" aria-labelledby="tabela-precos">
          <h2 id="tabela-precos" className="text-2xl font-bold">
            Formatos e valores
          </h2>
          <p className="mt-1 mb-6 text-muted-foreground">Banners para construtoras, financeiras, lojas de decoração, seguradoras e serviços ligados ao lar. Imagens em JPG ou PNG, link para o seu site.</p>
          <AdvertisingPricesTable items={table} />
          <p className="mt-3 text-xs text-muted-foreground">* Valores mensais. Pacotes trimestrais e semestrais com desconto. Consulte disponibilidade das posições.</p>
        </section>

        <section className="mt-14 rounded-2xl bg-brand px-6 py-10 text-brand-foreground sm:px-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold">Vamos conversar?</h2>
              <p className="mt-1 max-w-xl text-brand-foreground/80">Conte qual é o seu objetivo e montamos uma proposta com as posições mais adequadas.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-cta text-cta-foreground hover:bg-cta/90">
                <Link href="/contato?assunto=Publicidade%20no%20portal">Falar com a equipe</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-brand-foreground hover:bg-white/10 hover:text-brand-foreground">
                <a href={`mailto:${portal.email}?subject=Publicidade%20no%20portal`}>{portal.email}</a>
              </Button>
            </div>
          </div>
        </section>
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Publicidade", href: "/publicidade" }])} />
    </>
  );
}
