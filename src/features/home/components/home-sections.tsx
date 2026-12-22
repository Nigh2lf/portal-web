import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building, Megaphone, Sparkles, TrendingUp, UserRound, Wallet } from "lucide-react";
import type { MostListedNeighborhood, HomeTop, PropertySummary, PopularSearch, Portal } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { PropertyList } from "@/features/properties/components/property-list";
import { formatNumber } from "@/lib/utils/format";
import { inPlace, placePreposition } from "@/lib/tenant/place";
import { HomeSearchForm } from "./home-search-form";
import type { ComponentProps } from "react";

type SearchProps = ComponentProps<typeof HomeSearchForm>;

export function HeroHome({ portal, home, search }: { portal: Portal; home: HomeTop; search: SearchProps }) {
  return (
    <section className="relative isolate overflow-hidden bg-brand text-brand-foreground">
      <Image src={home.hero_image_url} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
      <div className="absolute inset-0 bg-gradient-to-b from-brand/70 via-brand/60 to-background" aria-hidden />
      <Container className="relative pt-14 pb-10 sm:pt-20 sm:pb-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold leading-tight drop-shadow-sm sm:text-5xl">
            Encontre o imóvel certo {placePreposition(portal)} <span className="text-highlight">{portal.main_city_name}</span>
          </h1>
          <p className="mt-3 text-base text-brand-foreground/85 sm:text-lg">
            Mais de <strong className="font-semibold text-brand-foreground">{formatNumber(home.total_properties)}</strong> imóveis anunciados por imobiliárias, corretores e proprietários da região.
          </p>
        </div>
        <div className="mt-8 text-foreground">
          <HomeSearchForm {...search} />
        </div>
      </Container>
    </section>
  );
}

export function SectionTitle({ title, description, icon: Icon, action }: { title: string; description?: string; icon?: typeof Sparkles; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold text-brand sm:text-3xl">
          {Icon && <Icon className="size-6 text-cta" aria-hidden />}
          {title}
        </h2>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function FeaturedSection({ featured, portal, favorites }: { featured: PropertySummary[]; portal: Portal; favorites: string[] }) {
  if (!featured.length) return null;
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <SectionTitle
          title="Imóveis em destaque"
          description="Seleção de anúncios em evidência neste momento."
          icon={Sparkles}
          action={
            <Button asChild variant="ghost" className="text-brand">
              <Link href="/imoveis">
                Ver todos os imóveis
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          }
        />
        <PropertyList properties={featured} favorites={favorites} portalName={portal.name} columns={4} />
      </Container>
    </section>
  );
}

export function MostSearchedSection({ searches }: { searches: PopularSearch[] }) {
  if (!searches.length) return null;
  return (
    <section className="bg-brand-soft/50 py-12 sm:py-16">
      <Container>
        <SectionTitle title="Imóveis mais procurados" description="As buscas mais feitas pelos visitantes nos últimos dias." icon={TrendingUp} />
        <ul className="flex flex-wrap gap-2.5">
          {searches.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="group flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand hover:shadow">
                {p.label}
                {p.total > 0 && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] tabular-nums text-muted-foreground group-hover:bg-brand-soft group-hover:text-brand">{p.total}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function NeighborhoodsSection({ neighborhoods }: { neighborhoods: MostListedNeighborhood[] }) {
  if (!neighborhoods.length) return null;
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <SectionTitle title="Bairros mais anunciados" description="Explore os bairros com mais imóveis disponíveis." icon={Building} />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {neighborhoods.map(({ neighborhood, city, href }) => (
            <li key={`${city.id}-${neighborhood.id}`}>
              <Link href={href} className="card-elevated card-elevated-hover flex h-full flex-col justify-between gap-2 p-4">
                <span>
                  <span className="block font-heading font-semibold leading-tight">{neighborhood.name}</span>
                  <span className="block text-xs text-muted-foreground">{city.name}</span>
                </span>
                <span className="text-sm text-brand">
                  <strong className="tabular-nums">{formatNumber(neighborhood.total_properties)}</strong> {neighborhood.total_properties === 1 ? "imóvel" : "imóveis"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function AdvertiseStrip({ portal }: { portal: Portal }) {
  const steps = [
    { Icon: UserRound, title: "Crie sua conta", text: "Cadastro rápido para imobiliárias, corretores e proprietários." },
    { Icon: Wallet, title: "Escolha um plano", text: "Planos para todos os tamanhos, inclusive gratuito para começar." },
    { Icon: Megaphone, title: "Publique e receba contatos", text: `Seu anúncio visível para quem procura imóveis ${inPlace(portal)}.` },
  ];
  return (
    <section className="bg-brand py-12 text-brand-foreground sm:py-16">
      <Container className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Anuncie seu imóvel no {portal.name}</h2>
          <p className="mt-2 max-w-xl text-brand-foreground/80">Alcance milhares de pessoas que buscam imóveis na região todos os meses. Simples, rápido e com contato direto com o interessado.</p>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {steps.map((p, i) => (
              <li key={p.title} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <p.Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs font-medium text-brand-foreground/60">Passo {i + 1}</span>
                  <span className="block font-semibold">{p.title}</span>
                  <span className="mt-0.5 block text-sm text-brand-foreground/75">{p.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Button asChild size="lg" className="bg-cta text-cta-foreground hover:bg-cta/90">
            <Link href="/anunciar">
              <Megaphone data-icon="inline-start" />
              Anunciar imóvel
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-brand-foreground hover:bg-white/10 hover:text-brand-foreground">
            <Link href="/planos">Conhecer os planos</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
