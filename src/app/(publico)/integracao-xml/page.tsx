import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { DocNav, DocXml } from "@/features/institutional/components/doc-xml";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Integração XML",
    description: `Documentação da carga automática de imóveis via XML no ${portal.name}: estrutura, exemplo e valores aceitos de tipos, cidades e bairros.`,
    path: "/integracao-xml",
  });
}

export default async function XmlIntegrationPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const [types, cities, neighborhoods] = await Promise.all([repo.listTypes(), repo.listCities(portal.id), repo.listNeighborhoods({ portalId: portal.id })]);

  return (
    <>
      <PageHeader
        title="Integração XML"
        subtitle="Manual para imobiliárias e CRMs enviarem anúncios automaticamente ao portal."
        crumbs={[{ name: "Integração XML" }]}
        compact
      />
      <Container className="grid gap-10 py-10 lg:grid-cols-[240px_1fr] sm:py-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <DocNav />
        </aside>
        <div className="min-w-0">
          <DocXml portalName={portal.name} types={types} cities={cities} neighborhoods={neighborhoods} />
        </div>
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Integração XML", href: "/integracao-xml" }])} />
    </>
  );
}
