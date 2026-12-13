import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyDetails } from "@/features/properties/components/property-details";
import { loadProperty } from "@/features/properties/server/detail";
import { getSession } from "@/lib/auth/session";
import { readFavorites } from "@/lib/favorites/cookie";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { formatCurrency, truncate } from "@/lib/utils/format";

type Props = PageProps<"/imovel/[slug]">;

async function resolvePage(props: Props) {
  const [{ slug }, sp, portal] = await Promise.all([props.params, props.searchParams, getPortal()]);
  const preview = sp.preview === "1";
  const session = preview ? await getSession() : null;
  const detail = await loadProperty(portal.id, slug, preview, session?.advertiser_id);
  return { portal, detail, preview };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { portal, detail, preview } = await resolvePage(props);
  if (!detail) return buildMetadata(portal, { title: "Imóvel não encontrado", noindex: true });
  const { property } = detail;
  const price = property.sale_price ?? property.rent_price ?? property.seasonal_price;
  const description = `${property.title}${price ? ` por ${formatCurrency(price)}` : ""}. ${truncate(property.description, 140)} Código ${property.code}.`;
  return buildMetadata(portal, {
    title: `${property.title} - Cód. ${property.code}`,
    description,
    path: `/imovel/${property.slug}`,
    image: property.photos[0]?.url ?? property.main_photo_url,
    type: "article",
    noindex: preview,
  });
}

export default async function PropertyPage(props: Props) {
  const [{ portal, detail, preview }, favorites] = await Promise.all([resolvePage(props), readFavorites()]);
  if (!detail) notFound();
  return <PropertyDetails portal={portal} detail={detail} favorites={favorites} preview={preview} />;
}
