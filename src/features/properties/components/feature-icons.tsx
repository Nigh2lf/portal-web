import { Bath, BedDouble, Car, LandPlot, Ruler, ShowerHead } from "lucide-react";
import { formatArea, plural } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Features {
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  built_area: number | null;
  area_total: number | null;
}

interface Props {
  property: Features;
  /** `compacto` para cards (ícone + número); `detalhado` para a página (ícone + rótulo). */
  variant?: "compacto" | "detalhado";
  className?: string;
}

export function FeatureIcons({ property, variant = "compacto", className }: Props) {
  const items = [
    property.bedrooms > 0 && { Icon: BedDouble, value: property.bedrooms, label: plural(property.bedrooms, "quarto") },
    property.suites > 0 && { Icon: ShowerHead, value: property.suites, label: plural(property.suites, "suíte") },
    property.bathrooms > 0 && { Icon: Bath, value: property.bathrooms, label: plural(property.bathrooms, "banheiro") },
    property.parking_spaces > 0 && { Icon: Car, value: property.parking_spaces, label: plural(property.parking_spaces, "vaga") },
    property.built_area ? { Icon: Ruler, value: formatArea(property.built_area), label: "construídos" } : false,
    property.area_total ? { Icon: LandPlot, value: formatArea(property.area_total), label: "de área total" } : false,
  ].filter(Boolean) as Array<{ Icon: typeof BedDouble; value: number | string; label: string }>;

  if (!items.length) return null;

  if (variant === "detalhado") {
    return (
      <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", className)}>
        {items.map(({ Icon, value, label }) => (
          <li key={label} className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block font-semibold tabular-nums">{value}</span>
              <span className="block text-xs text-muted-foreground">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-muted-foreground", className)}>
      {items.map(({ Icon, value, label }) => (
        <li key={label} className="flex items-center gap-1.5" title={`${value} ${label}`}>
          <Icon className="size-4 shrink-0 text-brand/70" aria-hidden />
          <span className="tabular-nums">{value}</span>
          <span className="sr-only">{label}</span>
        </li>
      ))}
    </ul>
  );
}
