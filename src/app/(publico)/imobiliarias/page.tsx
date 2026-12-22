import type { Metadata } from "next";
import Link from "next/link";
import { Building2, UserRound } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { AdvertiserCard } from "@/features/advertisers/components/advertiser-card";
import { getRepository } from "@/lib/api";
import type { AdvertiserSummary } from "@/lib/api/types";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace } from "@/lib/tenant/place";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: `Imobiliárias ${inPlace(portal)}`,
    description: `Imobiliárias e corretores de imóveis ${inPlace(portal, " e região")}. Telefone, WhatsApp, CRECI e todos os imóveis anunciados no ${portal.name}.`,
    path: "/imobiliarias",
  });
}

function Section({ id, title, description, icon, list, portalName }: { id: string; title: string; description: string; icon: React.ReactNode; list: AdvertiserSummary[]; portalName: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-24">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand">{icon}</span>
        <div>
          <h2 id={`${id}-titulo`} className="text-2xl font-bold">
            {title} <span className="text-base font-medium text-muted-foreground">({list.length})</span>
          </h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">Nenhum cadastro nesta categoria no momento.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <li key={a.id}>
              <AdvertiserCard advertiser={a} portalName={portalName} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AgenciesPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const { imobiliarias: agencies, corretores: realtors } = await repo.listAdvertisers(portal.id);
  const title = `Imobiliárias ${inPlace(portal)}`;

  return (
    <>
      <PageHeader
        title={title}
        subtitle={`Conheça as imobiliárias e corretores parceiros do ${portal.name}. Fale direto com quem anuncia e veja todos os imóveis de cada um.`}
        crumbs={[{ name: "Imobiliárias" }]}
        actions={
          <>
            <Button asChild variant="outline">
              <a href="#corretores">Corretores</a>
            </Button>
            <Button asChild>
              <Link href="/anunciar">Quero anunciar</Link>
            </Button>
          </>
        }
      />
      <Container className="space-y-16 py-10 sm:py-14">
        <Section
          id="imobiliarias"
          title="Imobiliárias"
          description="Empresas com CRECI ativo e equipe para atender você."
          icon={<Building2 className="size-5" aria-hidden />}
          list={agencies}
          portalName={portal.name}
        />
        <Section
          id="corretores"
          title="Corretores"
          description="Profissionais autônomos que anunciam no portal."
          icon={<UserRound className="size-5" aria-hidden />}
          list={realtors}
          portalName={portal.name}
        />
        <section className="rounded-2xl bg-brand px-6 py-10 text-center text-brand-foreground sm:px-10">
          <h2 className="text-2xl font-bold">É corretor ou tem uma imobiliária?</h2>
          <p className="mx-auto mt-2 max-w-xl text-brand-foreground/80">
            Apareça nesta página, tenha um hotsite com seus imóveis e receba contatos direto no seu WhatsApp.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-cta text-cta-foreground hover:bg-cta/90">
              <Link href="/cadastro">Cadastre-se</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-brand-foreground hover:bg-white/10 hover:text-brand-foreground">
              <Link href="/planos">Ver planos</Link>
            </Button>
          </div>
        </section>
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: title, href: "/imobiliarias" }])} />
    </>
  );
}
