import type { Metadata } from "next";
import { PropertyRequestSection } from "@/features/property-request/components/property-request-section";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, {
    title: "Encomende um imóvel às imobiliárias parceiras",
    description: `Envie seu pedido de imóvel a todas as imobiliárias parceiras do ${portal.name} de uma só vez.`,
    path: "/encomendar/parceiro",
  });
}

export default function PartnerPropertyRequestPage() {
  return <PropertyRequestSection partner />;
}
