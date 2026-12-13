import { Fragment, Suspense } from "react";
import Link from "next/link";
import { Building, Check, Clock3, Eye, Hash, Info, MapPin, Star } from "lucide-react";
import type { PropertyDetail } from "@/lib/api/repository";
import type { Portal } from "@/lib/api/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Container } from "@/components/layout/container";
import { InquiryForm } from "@/features/inquiry/components/inquiry-form";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { GOALS, searchLink } from "@/lib/search/filters";
import { JsonLd, breadcrumbJsonLd, propertyJsonLd } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/tenant/get-portal";
import { formatDate, formatCurrency, slugify } from "@/lib/utils/format";
import { AdvertiserBox } from "./advertiser-box";
import { FeatureIcons } from "./feature-icons";
import { Share } from "./share";
import { PropertyGallery } from "./property-gallery";
import { PRICE_SUFFIX, availableGoals, priceByGoal } from "./property-price";
import { RelatedProperties, RelatedPropertiesSkeleton } from "./related-properties";

interface Props {
  portal: Portal;
  detail: PropertyDetail;
  favorites: string[];
  preview: boolean;
}

export function PropertyDetails({ portal, detail, favorites, preview }: Props) {
  const { property, advertiser, links_relacionados: links_related } = detail;
  const url = absoluteUrl(portal, `/imovel/${property.slug}`);
  const goals = availableGoals(property);
  const crumbs = [
    { name: "Imóveis", href: "/imoveis" },
    { name: `${property.type_name} em ${property.city_name}`, href: searchLink({ goal: goals[0], types: [slugify(property.type_name)], city: slugify(property.city_name) }) },
    { name: property.neighborhood_name, href: searchLink({ goal: goals[0], types: [slugify(property.type_name)], city: slugify(property.city_name), neighborhoods: [slugify(property.neighborhood_name)] }) },
    { name: property.code, href: `/imovel/${property.slug}` },
  ];

  return (
    <>
      <JsonLd data={propertyJsonLd(portal, property)} />
      <JsonLd data={breadcrumbJsonLd(portal, [{ name: "Início", href: "/" }, ...crumbs])} />

      <Container className="py-5 sm:py-8">
        {preview && (
          <Alert className="mb-5 border-warning/50 bg-highlight/15">
            <Eye />
            <AlertTitle>Pré-visualização do anúncio</AlertTitle>
            <AlertDescription>
              Esta é a visualização do anunciante{property.status !== "publicado" || !property.active ? ": o imóvel ainda não está visível ao público" : ""}. Edite ou publique pelo{" "}
              <Link href={`/painel/imoveis/${property.id}/editar`}>painel</Link>.
            </AlertDescription>
          </Alert>
        )}

        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Início</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {crumbs.map((c, i) => {
              const hidden = i < crumbs.length - 2 ? "hidden sm:inline-flex" : undefined;
              return (
                <Fragment key={c.href}>
                  <BreadcrumbSeparator className={hidden} />
                  <BreadcrumbItem className={hidden}>
                    {i === crumbs.length - 1 ? (
                      <BreadcrumbPage>{c.name}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={c.href}>{c.name}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
          <div className="min-w-0 space-y-8">
            <PropertyGallery photos={property.photos} title={property.title} />

            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {property.ad_type !== "normal" && (
                  <Badge className={property.ad_type === "superdestaque" ? "bg-brand text-brand-foreground" : "bg-highlight text-foreground"}>
                    <Star className="fill-current" aria-hidden />
                    {property.ad_type === "superdestaque" ? "Superdestaque" : "Destaque"}
                  </Badge>
                )}
                <Badge variant="secondary">{property.type_name}</Badge>
                {property.in_condo && (
                  <Badge variant="outline">
                    <Building aria-hidden />
                    Em condomínio
                  </Badge>
                )}
              </div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold text-brand sm:text-3xl">{property.title}</h1>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-4" aria-hidden />
                      {property.neighborhood_name}, {property.city_name} - {property.uf}
                    </span>
                    <span className="flex items-center gap-1">
                      <Hash className="size-4" aria-hidden />
                      Código {property.code}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock3 className="size-4" aria-hidden />
                      Atualizado em {formatDate(property.updated_at)}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <FavoriteButton propertyId={property.id} initial={favorites.includes(property.id)} variant="botao" />
                  <Share url={url} title={property.title} />
                </div>
              </div>

              <div className="card-elevated grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-start">
                <dl className="flex flex-wrap gap-x-10 gap-y-3">
                  {goals.map((o) => {
                    const obj = GOALS.find((x) => x.value === o)!;
                    return (
                      <div key={o}>
                        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{obj.shortLabel}</dt>
                        <dd className="font-heading text-2xl font-bold text-brand tabular-nums sm:text-3xl">
                          {formatCurrency(priceByGoal(property, o))}
                          {PRICE_SUFFIX[o] && <span className="ml-1 text-sm font-medium text-muted-foreground">{PRICE_SUFFIX[o]}</span>}
                        </dd>
                      </div>
                    );
                  })}
                  {goals.length === 0 && (
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Preço</dt>
                      <dd className="font-heading text-2xl font-bold text-brand">Sob consulta</dd>
                    </div>
                  )}
                </dl>
                {property.fees.length > 0 && (
                  <ul className="space-y-1 text-sm sm:text-right">
                    {property.fees.map((t) => (
                      <li key={t.description} className="text-muted-foreground">
                        {t.description}: <strong className="text-foreground tabular-nums">{formatCurrency(t.value)}</strong>
                        {t.note && <span className="ml-1 text-xs">({t.note})</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </header>

            <FeatureIcons property={property} variant="detalhado" />

            {property.description && (
              <section aria-labelledby="descricao">
                <h2 id="descricao" className="mb-3 text-xl font-semibold">
                  Sobre o imóvel
                </h2>
                <div className="prose-portal" dangerouslySetInnerHTML={{ __html: property.description }} />
              </section>
            )}

            {property.amenities.length > 0 && <FeatureList title="Características do imóvel" items={property.amenities} />}
            {property.condo_amenities.length > 0 && <FeatureList title="Características do condomínio" items={property.condo_amenities} />}

            <p className="flex items-start gap-2 rounded-xl bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              Preços e condições sujeitos a confirmação com o anunciante. O {portal.name} apenas divulga os anúncios e não participa da negociação.
            </p>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Anunciante">
            <div className="card-elevated p-5 sm:p-6">
              <AdvertiserBox advertiser={advertiser} portalName={portal.name} propertyId={property.id} code={property.code} />
              <div className="my-5 border-t" />
              <h2 className="mb-3 font-heading text-base font-semibold">Fale com o anunciante</h2>
              <InquiryForm propertyId={property.id} code={property.code} title={property.title} portalName={portal.name} />
            </div>
          </aside>
        </div>

        <Suspense fallback={<RelatedPropertiesSkeleton />}>
          <RelatedProperties
            portal={portal}
            propertySlug={property.slug}
            goal={goals[0]}
            seeMoreHref={searchLink({ goal: goals[0], types: [slugify(property.type_name)], city: slugify(property.city_name) })}
            favorites={favorites}
          />
        </Suspense>

        {links_related.length > 0 && (
          <section className="mt-12" aria-labelledby="links-relacionados">
            <h2 id="links-relacionados" className="mb-4 text-lg font-semibold">
              Links relacionados
            </h2>
            <ul className="flex flex-wrap gap-2">
              {links_related.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block rounded-full border bg-card px-3.5 py-1.5 text-sm transition-colors hover:border-brand/40 hover:bg-brand-soft hover:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}

function FeatureList({ title, items }: { title: string; items: string[] }) {
  const id = slugify(title);
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 text-xl font-semibold">
        {title}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
              <Check className="size-3.5" aria-hidden />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
