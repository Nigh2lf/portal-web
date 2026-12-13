import type { MetadataRoute } from "next";
import { getPortal, absoluteUrl } from "@/lib/tenant/get-portal";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const portal = await getPortal();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/painel", "/painel/", "/api/", "/recuperar-senha", "/favoritos"],
      },
    ],
    sitemap: absoluteUrl(portal, "/sitemap.xml"),
    host: absoluteUrl(portal, "/").replace(/\/$/, ""),
  };
}
