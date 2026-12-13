import type { MetadataRoute } from "next";
import { getRepository } from "@/lib/api";
import { getPortal, absoluteUrl } from "@/lib/tenant/get-portal";

const STATIC_ROUTES: Array<{ path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "/", priority: 1, freq: "daily" },
  { path: "/imoveis", priority: 0.9, freq: "hourly" },
  { path: "/imobiliarias", priority: 0.8, freq: "weekly" },
  { path: "/blog", priority: 0.7, freq: "weekly" },
  { path: "/dicas", priority: 0.6, freq: "monthly" },
  { path: "/planos", priority: 0.7, freq: "monthly" },
  { path: "/anunciar", priority: 0.7, freq: "monthly" },
  { path: "/cadastro", priority: 0.5, freq: "monthly" },
  { path: "/encomendar", priority: 0.6, freq: "monthly" },
  { path: "/encomendar/parceiro", priority: 0.5, freq: "monthly" },
  { path: "/contato", priority: 0.6, freq: "yearly" },
  { path: "/publicidade", priority: 0.4, freq: "yearly" },
  { path: "/integracao-xml", priority: 0.4, freq: "yearly" },
  { path: "/quem-somos", priority: 0.4, freq: "yearly" },
  { path: "/termos-de-uso", priority: 0.2, freq: "yearly" },
  { path: "/mapa-do-site", priority: 0.3, freq: "monthly" },
];

/** Sitemap por portal (tenant resolvido pelo host da requisição). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [portal, repo] = await Promise.all([getPortal(), getRepository()]);
  const [posts, advertisers, searches] = await Promise.all([repo.listPosts(1, 500), repo.listAdvertisers(portal.id), repo.getPopularSearches(portal.id, 50)]);
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((e) => ({
    url: absoluteUrl(portal, e.path),
    lastModified: now,
    changeFrequency: e.freq,
    priority: e.priority,
  }));

  const blog: MetadataRoute.Sitemap = posts.results.map((p) => ({
    url: absoluteUrl(portal, `/blog/${p.slug}`),
    lastModified: new Date(p.published_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const hotsites: MetadataRoute.Sitemap = [...advertisers.imobiliarias, ...advertisers.corretores]
    .filter((a) => a.hotsite)
    .map((a) => ({
      url: absoluteUrl(portal, `/imobiliarias/${a.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

  const searchEntries: MetadataRoute.Sitemap = searches.map((p) => ({
    url: absoluteUrl(portal, p.href),
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const seen = new Set<string>();
  return [...staticEntries, ...searchEntries, ...hotsites, ...blog].filter((e) => {
    if (seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}
