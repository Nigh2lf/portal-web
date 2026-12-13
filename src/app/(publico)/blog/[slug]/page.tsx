import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Share } from "@/features/blog/components/share";
import { PostCard } from "@/features/blog/components/post-card";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal, absoluteUrl } from "@/lib/tenant/get-portal";
import { formatLongDate } from "@/lib/utils/format";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const [portal, repo, { slug }] = await Promise.all([getPortal(), getRepository(), params]);
  const post = await repo.getPost(slug);
  if (!post) return buildMetadata(portal, { title: "Publicação não encontrada", noindex: true });
  return {
    ...buildMetadata(portal, { title: post.title, description: post.summary, path: `/blog/${post.slug}`, image: post.image_url, type: "article" }),
    authors: [{ name: post.author }],
    openGraph: {
      type: "article",
      title: `${post.title} | ${portal.name}`,
      description: post.summary,
      url: absoluteUrl(portal, `/blog/${post.slug}`),
      siteName: portal.name,
      locale: "pt_BR",
      images: [{ url: post.image_url }],
      publishedTime: post.published_at,
      authors: [post.author],
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const [portal, repo, { slug }] = await Promise.all([getPortal(), getRepository(), params]);
  const post = await repo.getPost(slug);
  if (!post) notFound();

  const others = (await repo.listPosts(1, 4)).results.filter((p) => p.id !== post.id).slice(0, 3);
  const url = absoluteUrl(portal, `/blog/${post.slug}`);

  return (
    <>
      <article>
        <header className="border-b bg-gradient-to-br from-brand-soft/80 via-background to-background">
          <Container className="max-w-4xl py-8 sm:py-12">
            <nav aria-label="Navegação estrutural" className="mb-4 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Início
              </Link>
              <span className="mx-1.5">/</span>
              <Link href="/blog" className="hover:text-foreground">
                Blog
              </Link>
            </nav>
            <h1 className="text-3xl font-bold leading-tight text-brand sm:text-4xl lg:text-5xl">{post.title}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{post.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-4" aria-hidden />
                {post.author}
              </span>
              <time dateTime={post.published_at} className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden />
                {formatLongDate(post.published_at)}
              </time>
            </div>
          </Container>
        </header>

        <Container className="max-w-4xl py-8 sm:py-10">
          <div className="relative aspect-[1200/630] overflow-hidden rounded-2xl shadow-[var(--shadow-card)]">
            <Image src={post.image_url} alt={post.title} fill priority sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
          </div>

          <div className="prose-portal mx-auto mt-10 max-w-3xl text-[1.05rem]" dangerouslySetInnerHTML={{ __html: post.content_html }} />

          <Separator className="my-10" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Share url={url} title={post.title} />
            <Button asChild variant="ghost">
              <Link href="/blog">
                <ArrowLeft data-icon="inline-start" />
                Voltar ao blog
              </Link>
            </Button>
          </div>
        </Container>
      </article>

      {others.length > 0 && (
        <section className="border-t bg-muted/40" aria-labelledby="outros-posts">
          <Container className="py-12">
            <h2 id="outros-posts" className="text-2xl font-bold">
              Outros posts
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.summary,
          image: [post.image_url],
          datePublished: post.published_at,
          dateModified: post.published_at,
          author: { "@type": "Person", name: post.author },
          publisher: { "@type": "Organization", name: portal.name, logo: { "@type": "ImageObject", url: absoluteUrl(portal, portal.logo_url) } },
          mainEntityOfPage: url,
          inLanguage: "pt-BR",
        }}
      />
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Blog", href: "/blog" }, { name: post.title, href: `/blog/${post.slug}` }])} />
    </>
  );
}
