import type { Property, Portal } from "@/lib/api/types";
import { absoluteUrl } from "@/lib/tenant/get-portal";
import { formatPhone } from "@/lib/utils/format";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function organizationJsonLd(portal: Portal) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: portal.name,
    url: absoluteUrl(portal),
    logo: absoluteUrl(portal, portal.logo_url),
    email: portal.email,
    telephone: portal.phone ? `+55 ${formatPhone(portal.phone)}` : undefined,
    address: { "@type": "PostalAddress", streetAddress: portal.address, addressLocality: portal.main_city_name, addressRegion: portal.main_city_uf, addressCountry: "BR" },
    sameAs: [portal.facebook, portal.instagram].filter(Boolean),
  };
}

export function breadcrumbJsonLd(portal: Portal, items: Array<{ name: string; href: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(portal, it.href) })),
  };
}

export function propertyJsonLd(portal: Portal, property: Property) {
  const price = property.sale_price ?? property.rent_price ?? property.seasonal_price ?? 0;
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    url: absoluteUrl(portal, `/imovel/${property.slug}`),
    description: property.description.replace(/<[^>]+>/g, " ").trim(),
    image: property.photos.map((f) => f.url),
    datePosted: property.created_at,
    offers: { "@type": "Offer", price, priceCurrency: "BRL", availability: "https://schema.org/InStock" },
    address: { "@type": "PostalAddress", addressLocality: property.city_name, addressRegion: property.uf, addressCountry: "BR" },
    numberOfRooms: property.bedrooms,
    floorSize: property.built_area ? { "@type": "QuantitativeValue", value: property.built_area, unitCode: "MTK" } : undefined,
  };
}
