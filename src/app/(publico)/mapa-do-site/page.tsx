import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Building2, Compass, Megaphone, Search } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { getRepository } from "@/lib/api";
import { searchLink } from "@/lib/search/filters";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace } from "@/lib/tenant/place";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Mapa do site", description: `Todas as páginas e buscas do ${portal.name}.`, path: "/mapa-do-site" });
}

interface Group {
  id: string;
  title: string;
  icon: React.ReactNode;
  links: Array<{ label: string; href: string }>;
  columns?: boolean;
}

function Block({ g }: { g: Group }) {
  if (g.links.length === 0) return null;
  return (
    <section id={g.id} aria-labelledby={`${g.id}-titulo`} className="card-elevated p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">{g.icon}</span>
        <h2 id={`${g.id}-titulo`} className="text-lg font-semibold">
          {g.title} <span className="text-sm font-normal text-muted-foreground">({g.links.length})</span>
        </h2>
      </div>
      <ul className={g.columns ? "mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2" : "mt-4 space-y-1.5 text-sm"}>
        {g.links.map((l) => (
          <li key={`${l.href}-${l.label}`}>
            <Link href={l.href} className="text-foreground/80 underline-offset-4 hover:text-brand hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function SitemapPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const [searches, { imobiliarias: agencies, corretores: realtors }, posts, tips] = await Promise.all([
    repo.getPopularSearches(portal.id, 30),
    repo.listAdvertisers(portal.id),
    repo.listPosts(1, 50),
    repo.listTips(),
  ]);
  const hotsites = [...agencies, ...realtors].filter((a) => a.hotsite).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  const groups: Group[] = [
    {
      id: "principais",
      title: "Principais páginas",
      icon: <Compass className="size-4" aria-hidden />,
      links: [
        { label: "Página inicial", href: "/" },
        { label: "Buscar imóveis", href: "/imoveis" },
        { label: "Comprar", href: searchLink({ goal: "comprar" }) },
        { label: "Alugar", href: searchLink({ goal: "alugar" }) },
        { label: "Temporada", href: searchLink({ goal: "temporada" }) },
        { label: "Meus favoritos", href: "/favoritos" },
        { label: `Imobiliárias ${inPlace(portal)}`, href: "/imobiliarias" },
        { label: "Encomende um imóvel", href: "/encomendar" },
        { label: "Encomenda às imobiliárias parceiras", href: "/encomendar/parceiro" },
        { label: "Contato", href: "/contato" },
        { label: "Quem somos", href: "/quem-somos" },
        { label: "Termos de uso", href: "/termos-de-uso" },
      ],
      columns: true,
    },
    {
      id: "buscas",
      title: "Buscas mais procuradas",
      icon: <Search className="size-4" aria-hidden />,
      links: searches.map((p) => ({ label: p.label, href: p.href })),
      columns: true,
    },
    {
      id: "imobiliarias",
      title: "Imobiliárias e corretores com hotsite",
      icon: <Building2 className="size-4" aria-hidden />,
      links: hotsites.map((a) => ({ label: a.name, href: `/imobiliarias/${a.slug}` })),
      columns: true,
    },
    {
      id: "conteudo",
      title: "Conteúdo",
      icon: <BookOpen className="size-4" aria-hidden />,
      links: [
        { label: "Dicas", href: "/dicas" },
        ...tips.slice(0, 10).map((d) => ({ label: `Dica: ${d.title}`, href: "/dicas" })),
        { label: "Blog", href: "/blog" },
        ...posts.results.map((p) => ({ label: p.title, href: `/blog/${p.slug}` })),
      ],
      columns: true,
    },
    {
      id: "anunciante",
      title: "Para anunciantes",
      icon: <Megaphone className="size-4" aria-hidden />,
      links: [
        { label: "Anunciar / Área do anunciante", href: "/anunciar" },
        { label: "Planos", href: "/planos" },
        { label: "Cadastre-se", href: "/cadastro" },
        { label: "Recuperar senha", href: "/recuperar-senha" },
        { label: "Painel do anunciante", href: "/painel" },
        { label: "Publicidade", href: "/publicidade" },
        { label: "Integração XML", href: "/integracao-xml" },
      ],
    },
  ];

  return (
    <>
      <PageHeader title="Mapa do site" subtitle={`Todas as páginas, buscas e conteúdos do ${portal.name}.`} crumbs={[{ name: "Mapa do site" }]} compact />
      <Container className="py-10 sm:py-14">
        <nav aria-label="Seções" className="mb-8 flex flex-wrap gap-2 text-sm">
          {groups
            .filter((g) => g.links.length)
            .map((g) => (
              <a key={g.id} href={`#${g.id}`} className="rounded-full border bg-card px-3 py-1 hover:border-brand hover:text-brand">
                {g.title}
              </a>
            ))}
        </nav>
        <div className="grid gap-6 lg:grid-cols-2">
          {groups.map((g) => (
            <Block key={g.id} g={g} />
          ))}
        </div>
      </Container>
    </>
  );
}
