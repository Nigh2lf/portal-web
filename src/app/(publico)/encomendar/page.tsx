import type { Metadata } from "next";
import { PropertyRequestSection } from "@/features/property-request/components/property-request-section";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Encomende um imóvel",
    description: `Diga o que procura e o ${portal.name} ajuda você a encontrar o imóvel ideal em ${portal.main_city_name} e região.`,
    path: "/encomendar",
  });
}

export default function PropertyRequestPage() {
  return <PropertyRequestSection partner={false} />;
}
