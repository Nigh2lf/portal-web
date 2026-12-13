import { Suspense } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import {
  HomeNeighborhoods,
  HomeNeighborhoodsSkeleton,
  HomeFeatured,
  HomeFeaturedSkeleton,
  HomeMostSearched,
  HomeMostSearchedSkeleton,
} from "@/features/home/components/home-sections-async";
import { AdvertiseStrip, HeroHome } from "@/features/home/components/home-sections";
import { PopupHome } from "@/features/home/components/popup-home";
import { AdvertisementBanner } from "@/features/properties/components/advertisement-banner";
import { getRepository } from "@/lib/api";
import { readFavorites } from "@/lib/favorites/cookie";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { path: "/" });
}

export default async function HomePage() {
  const [portal, repo, favorites] = await Promise.all([getPortal(), getRepository(), readFavorites()]);
  // Só o topo (hero, busca e banner) espera os dados; as seções abaixo chegam em seguida.
  const [top, types, cities] = await Promise.all([repo.getHomeTop(portal.id), repo.listTypes(), repo.listCities(portal.id)]);
  const defaultCitySlug = cities.find((c) => c.id === portal.main_city_id)?.slug ?? cities[0]?.slug ?? "";
  const initialNeighborhoods = portal.show_city ? [] : await repo.listNeighborhoods({ citySlug: defaultCitySlug, portalId: portal.id, withProperties: true });

  return (
    <>
      <HeroHome portal={portal} home={top} search={{ types, cities, initialNeighborhoods, showCity: portal.show_city, defaultCitySlug }} />

      {top.banner_home && (
        <Container className="pt-8">
          <AdvertisementBanner ad={top.banner_home} />
        </Container>
      )}

      <Suspense fallback={<HomeFeaturedSkeleton />}>
        <HomeFeatured portal={portal} favorites={favorites} />
      </Suspense>
      <Suspense fallback={<HomeMostSearchedSkeleton />}>
        <HomeMostSearched portal={portal} />
      </Suspense>
      <Suspense fallback={<HomeNeighborhoodsSkeleton />}>
        <HomeNeighborhoods portal={portal} />
      </Suspense>
      <AdvertiseStrip portal={portal} />

      <PopupHome ad={top.popup_home} />
    </>
  );
}
