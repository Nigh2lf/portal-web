import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { SearchPagination } from "@/features/blog/components/pagination";
import { PostCard } from "@/features/blog/components/post-card";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace, ofPlace } from "@/lib/tenant/place";

const PER_PAGE = 9;

function pageFrom(sp: Record<string, string | string[] | undefined>) {
  const raw = Array.isArray(sp.pagina) ? sp.pagina[0] : sp.pagina;
  const n = Number(raw ?? 1);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

const pageHref = (p: number) => (p <= 1 ? "/blog" : `/blog?pagina=${p}`);

export async function generateMetadata({ searchParams }: PageProps<"/blog">): Promise<Metadata> {
  const [portal, sp] = await Promise.all([getPortal(), searchParams]);
  const page = pageFrom(sp);
  return buildMetadata(portal, {
    title: page > 1 ? `Blog - página ${page}` : "Blog",
    description: `Dicas, notícias e guias sobre o mercado imobiliário ${ofPlace(portal, " e região serrana")}. Conteúdo do ${portal.name}.`,
    path: pageHref(page),
  });
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const [portal, repo, sp] = await Promise.all([getPortal(), getRepository(), searchParams]);
  const page = pageFrom(sp);
  const { results, total, total_pages } = await repo.listPosts(page, PER_PAGE);
  if (page > 1 && page > total_pages) notFound();

  const [first, ...rest] = results;

  return (
    <>
      <PageHeader
        title="Blog"
        subtitle={`Guias, dicas e novidades sobre comprar, vender e alugar imóveis ${inPlace(portal, " e região")}.`}
        crumbs={[{ name: "Blog" }]}
      />
      <Container className="py-10 sm:py-14">
        {results.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">Ainda não há publicações.</p>
        ) : (
          <>
            {page === 1 && first && (
              <div className="mb-10">
                <PostCard post={first} destaque />
              </div>
            )}
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(page === 1 ? rest : results).map((post) => (
                <li key={post.id}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
            <div className="mt-12 flex flex-col items-center gap-3">
              <SearchPagination page={page} totalPages={total_pages} href={pageHref} />
              <p className="text-xs text-muted-foreground">
                {total} {total === 1 ? "publicação" : "publicações"}
              </p>
            </div>
          </>
        )}
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Blog", href: "/blog" }])} />
    </>
  );
}
