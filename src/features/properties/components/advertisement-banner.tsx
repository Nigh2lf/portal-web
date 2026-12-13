import Image from "next/image";
import type { Advertisement } from "@/lib/api/types";
import { cn } from "@/lib/utils";

interface Props {
  ad: Advertisement | null;
  className?: string;
  /** Proporção da imagem: `faixa` (horizontal) ou `quadro`. */
  format?: "faixa" | "quadro";
}

/**
 * Banner publicitário. Por enquanto aponta direto para `pub.link`; quando o
 * endpoint `/api/publicidade/{id}` existir, basta trocar o href para registrar o clique.
 */
export function AdvertisementBanner({ ad, className, format: format = "faixa" }: Props) {
  if (!ad) return null;
  return (
    <a
      href={ad.link}
      target={ad.new_tab ? "_blank" : undefined}
      rel={ad.new_tab ? "noopener noreferrer sponsored" : "sponsored"}
      aria-label={`Publicidade: ${ad.name}`}
      className={cn("group relative block overflow-hidden rounded-xl ring-1 ring-foreground/10", format === "faixa" ? "aspect-[6/1] max-sm:aspect-[3/1]" : "aspect-[4/3]", className)}
    >
      <Image src={ad.image_url} alt={ad.name} fill sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
      <span className="absolute bottom-2 right-2 rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">Publicidade</span>
    </a>
  );
}
