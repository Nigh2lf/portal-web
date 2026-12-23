import { permanentRedirect } from "next/navigation";

/** Antiga encomenda "às imobiliárias parceiras": agora toda encomenda chega ao portal, que repassa pelo admin. */
export default function PartnerPropertyRequestPage() {
  permanentRedirect("/encomendar");
}
