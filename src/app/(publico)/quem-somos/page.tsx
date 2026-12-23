import type { Metadata } from "next";
import Link from "next/link";
import { Building2, HeartHandshake, Rocket, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getRepository } from "@/lib/api";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { inPlace, ofPlace } from "@/lib/tenant/place";
import { formatNumber, formatPhone } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Quem somos",
    description: `Conheça o ${portal.name}, portal de classificados de imóveis focado ${inPlace(portal, " e arredores")}, uma divisão da TrustInfo.`,
    path: "/quem-somos",
  });
}

export default async function AboutPage() {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const { imobiliarias: agencies, corretores: realtors } = await repo.listAdvertisers(portal.id);
  const domain = portal.domain.replace(/^www\./, "");
  const milestones = [
    { year: "2000", icon: Building2, title: "Nasce a TrustInfo", text: "Empresa de tecnologia em Itaipava/RJ, totalmente focada em soluções web." },
    { year: "2004", icon: Rocket, title: "TrustImóvel", text: "Lançamos nosso sistema de gestão de conteúdo para sites de imobiliárias." },
    { year: "Hoje", icon: Sparkles, title: portal.name, text: `Uma mídia que unifica os imóveis ${ofPlace(portal, " e arredores")} em um só lugar.` },
  ];
  const numbers = [
    { value: `+${formatNumber(portal.total_properties)}`, label: "imóveis anunciados" },
    { value: formatNumber(agencies.length + realtors.length), label: "imobiliárias e corretores" },
    { value: "+18 mil", label: "buscas por mês" },
  ];

  return (
    <>
      <PageHeader title="O que nós somos" subtitle={portal.about} crumbs={[{ name: "Quem somos" }]} />
      <Container className="grid gap-12 py-10 lg:grid-cols-[1.3fr_1fr] sm:py-14">
        <div className="prose-portal max-w-none text-[1.05rem]">
          <p>
            O <strong>{portal.name}</strong> é um portal de classificados de imóveis focado {inPlace(portal, " e arredores")}.
          </p>
          <p>
            O portal é uma divisão da <strong>TrustInfo</strong>, uma empresa de tecnologia fundada em 2000, localizada em Itaipava/RJ, totalmente focada em soluções web.
          </p>
          <p>
            Somos determinados em gerar valor. Desde 2004, quando lançamos o <strong>TrustImóvel</strong> (nosso sistema de gerenciamento de conteúdo para sites de imobiliárias), observamos um
            mercado carente de uma mídia que pudesse unificar todos os imóveis da nossa região.
          </p>
          <p>
            E assim foi feito. O {portal.name} oferece ao visitante uma experiência de navegação simples, rápida e intuitiva, com grande conteúdo do mercado imobiliário da região serrana do Rio de
            Janeiro. Em <strong>{domain}</strong> você encontra casas, apartamentos, sítios e terrenos anunciados por imobiliárias, corretores e proprietários, com contato direto com quem anuncia.
          </p>
          <p>Estamos honrados com a sua visita. Aproveite... e bons negócios.</p>

          <div className="not-prose mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/imoveis">Buscar imóveis</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/anunciar">Quero anunciar</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/contato">Fale conosco</Link>
            </Button>
          </div>
        </div>

        <aside className="space-y-6">
          <dl className="grid grid-cols-3 gap-3">
            {numbers.map((n) => (
              <div key={n.label} className="card-elevated p-4 text-center">
                <dd className="font-heading text-xl font-extrabold text-brand sm:text-2xl">{n.value}</dd>
                <dt className="mt-1 text-[11px] leading-tight text-muted-foreground">{n.label}</dt>
              </div>
            ))}
          </dl>
          <ol className="card-elevated relative space-y-6 p-6">
            <span className="absolute top-8 bottom-8 left-[2.45rem] w-px bg-border" aria-hidden />
            {milestones.map((m) => (
              <li key={m.year} className="relative flex gap-4">
                <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand ring-4 ring-card">
                  <m.icon className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{m.year}</p>
                  <p className="font-semibold">{m.title}</p>
                  <p className="text-sm text-muted-foreground">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="rounded-xl border border-dashed p-5 text-sm">
            <HeartHandshake className="size-6 text-brand" aria-hidden />
            <p className="mt-2 text-muted-foreground">
              <strong className="text-foreground">{portal.name}</strong>
              <br />
              {portal.address}
              <br />
              {formatPhone(portal.phone)} ·{" "}
              <a href={`mailto:${portal.email}`} className="text-brand underline-offset-4 hover:underline">
                {portal.email}
              </a>
            </p>
          </div>
        </aside>
      </Container>
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, { name: "Quem somos", href: "/quem-somos" }])} />
    </>
  );
}
