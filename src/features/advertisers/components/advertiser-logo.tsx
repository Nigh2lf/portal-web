import Image from "next/image";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  name: string;
  logoUrl: string | null;
  size?: number;
  className?: string;
}

/** Logo do anunciante com fallback em iniciais (sem dependência de client). */
export function AdvertiserLogo({ name, logoUrl, size = 72, className }: Props) {
  if (logoUrl) {
    return (
      <div
        className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white p-1.5", className)}
        style={{ width: size, height: size }}
      >
        <Image src={logoUrl} alt={name} width={size} height={size} className="h-full w-full object-contain" />
      </div>
    );
  }
  return (
    <div
      className={cn("flex shrink-0 items-center justify-center rounded-xl bg-brand-soft font-heading text-xl font-bold text-brand", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}
