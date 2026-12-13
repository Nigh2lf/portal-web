import Image from "next/image";
import Link from "next/link";
import { Crown, MapPin, Star } from "lucide-react";
import type { PropertySummary, Goal } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { InquiryButton } from "@/features/inquiry/components/inquiry-dialog";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import { CardPhotos } from "./card-photos";
import { FeatureIcons } from "./feature-icons";
import { PropertyPrice, shownGoal, availableGoals } from "./property-price";

interface Props {
  property: PropertySummary;
  /** Objetivo ativo na busca: define qual preço aparece em destaque. */
  goal?: Goal;
  favorite: boolean;
  portalName: string;
  /** `priority` no `next/image` para os primeiros cards acima da dobra. */
  priority?: boolean;
  /** Na página de favoritos o coração vira um botão "Remover". */
  favoritesMode?: boolean;
  /** Dentro de `<ViewArea>`: vira card horizontal quando o visitante escolhe "um por linha". */
  toggleable?: boolean;
  className?: string;
}

// Classes aplicadas só quando o contêiner está em `data-visao="lista"` e a tela é sm+.
const LIST = {
  card: "sm:group-data-[visao=lista]/visao:flex-row",
  photo: "sm:group-data-[visao=lista]/visao:w-72 sm:group-data-[visao=lista]/visao:shrink-0 sm:group-data-[visao=lista]/visao:self-stretch md:group-data-[visao=lista]/visao:w-80 lg:group-data-[visao=lista]/visao:w-96",
  body: "sm:group-data-[visao=lista]/visao:p-5",
  summary: "sm:group-data-[visao=lista]/visao:line-clamp-3",
};

export function PropertyCard({
  property,
  goal,
  favorite,
  portalName,
  priority,
  favoritesMode,
  toggleable,
  className,
}: Props) {
  const href = `/imovel/${property.slug}`;
  const obj = shownGoal(property, goal);
  const others = availableGoals(property).filter((o) => o !== obj);
  const local = `${property.neighborhood_name}, ${property.city_name} - ${property.uf}`;

  return (
    <article
      className={cn(
        "card-elevated card-elevated-hover group relative flex flex-col overflow-hidden",
        toggleable && LIST.card,
        className,
      )}
    >
      <div className={cn("bg-muted relative aspect-[4/3] overflow-hidden", toggleable && LIST.photo)}>
        <CardPhotos
          slug={property.slug}
          href={href}
          title={property.title}
          coverUrl={property.main_photo_url}
          total={property.total_photos}
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
        />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {property.ad_type === "superdestaque" ? (
              <Badge className="bg-brand text-brand-foreground pointer-events-auto shadow-sm">
                <Crown className="fill-current" aria-hidden />
                Superdestaque
              </Badge>
            ) : property.ad_type === "destaque" ? (
              <Badge className="bg-highlight text-foreground pointer-events-auto shadow-sm">
                <Star className="fill-current" aria-hidden />
                Destaque
              </Badge>
            ) : null}
            {others.map((o) => (
              <Badge
                key={o}
                variant="secondary"
                className="text-foreground pointer-events-auto bg-white/90 shadow-sm"
              >
                {o === "comprar" ? "Venda" : o === "alugar" ? "Aluguel" : "Temporada"}
              </Badge>
            ))}
          </div>
          {!favoritesMode && (
            <div className="pointer-events-auto">
              <FavoriteButton propertyId={property.id} initial={favorite} />
            </div>
          )}
        </div>

        {/* O contador de fotos fica no canto direito, dentro de `CardPhotos`. */}
        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 pr-16 text-white">
          <PropertyPrice prices={property} goal={obj} size="md" withLabel className="drop-shadow" />
        </div>
      </div>

      <div className={cn("flex flex-1 flex-col gap-2.5 p-4", toggleable && LIST.body)}>
        <div>
          <h3 className="font-heading text-base leading-snug font-semibold">
            <Link href={href} className="hover:text-brand line-clamp-2 focus-visible:outline-none">
              {property.title}
            </Link>
          </h3>
          <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{local}</span>
            <span className="text-muted-foreground/80 ml-auto shrink-0 text-xs">Cód. {property.code}</span>
          </p>
        </div>

        <FeatureIcons property={property} />

        {property.description_summary && (
          <p className={cn("text-muted-foreground line-clamp-2 text-sm", toggleable && LIST.summary)}>
            {property.description_summary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-3">
          <Advertiser property={property} />
          <div className="flex shrink-0 items-center gap-1.5">
            {favoritesMode && <FavoriteButton propertyId={property.id} initial={true} variant="remover" />}
            <InquiryButton
              propertyId={property.id}
              code={property.code}
              title={property.title}
              portalName={portalName}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function Advertiser({ property }: { property: PropertySummary }) {
  const content = (
    <>
      <span className="ring-foreground/10 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1">
        {property.advertiser_logo_url ? (
          <Image
            src={property.advertiser_logo_url}
            alt=""
            width={32}
            height={32}
            className="size-full object-contain p-0.5"
          />
        ) : (
          <span className="bg-brand-soft text-brand flex size-full items-center justify-center text-[10px] font-semibold">
            {initials(property.advertiser_name)}
          </span>
        )}
      </span>
      <span className="text-muted-foreground truncate text-xs">{property.advertiser_name}</span>
    </>
  );
  if (property.advertiser_slug) {
    return (
      <Link
        href={`/imobiliarias/${property.advertiser_slug}`}
        className="hover:text-brand flex min-w-0 items-center gap-2"
        title={`Ver imóveis de ${property.advertiser_name}`}
      >
        {content}
      </Link>
    );
  }
  return <div className="flex min-w-0 items-center gap-2">{content}</div>;
}
