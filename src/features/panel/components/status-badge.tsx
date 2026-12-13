import { CircleCheck, CircleDashed, CirclePause, Crown, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Property, AdType } from "@/lib/api/types";
import { propertyStatus } from "../utils";

export function StatusBadge({ property }: { property: Pick<Property, "active" | "status"> }) {
  const status = propertyStatus(property);
  if (status === "ativo")
    return (
      <Badge className="bg-success/15 text-success border-success/20">
        <CircleCheck aria-hidden /> Ativo
      </Badge>
    );
  if (status === "rascunho")
    return (
      <Badge variant="outline" className="text-muted-foreground">
        <CircleDashed aria-hidden /> Rascunho
      </Badge>
    );
  return (
    <Badge variant="secondary" className="text-muted-foreground">
      <CirclePause aria-hidden /> Inativo
    </Badge>
  );
}

export function FeaturedBadge({ type: type = "destaque" }: { type?: AdType }) {
  if (type === "superdestaque") {
    return (
      <Badge className="bg-brand text-brand-foreground">
        <Crown aria-hidden className="fill-current" /> Superdestaque
      </Badge>
    );
  }
  return (
    <Badge className="bg-highlight/20 text-foreground border-highlight/40">
      <Star aria-hidden className="fill-current" /> Destaque
    </Badge>
  );
}
