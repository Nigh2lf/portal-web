import type { Metadata } from "next";
import type { Portal } from "@/lib/api/types";
import { absoluteUrl } from "@/lib/tenant/get-portal";

interface Options {
  title?: string;
  description?: string;
  path?: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
}

/** Metadata padrão por portal. Título vira "X | Nome do Portal". */
export function buildMetadata(portal: Portal, o: Options = {}): Metadata {
  const title = o.title ? `${o.title} | ${portal.name}` : portal.default_title;
  const description = o.description ?? portal.default_description;
  const url = absoluteUrl(portal, o.path ?? "/");
  const image = o.image ?? absoluteUrl(portal, portal.og_image_url);
  return {
    title,
    description,
    keywords: portal.default_keywords,
    alternates: { canonical: url },
    robots: o.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: portal.name,
      locale: "pt_BR",
      type: o.type ?? "website",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
