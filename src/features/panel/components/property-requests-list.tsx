import { Mail, Phone, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Neighborhood, City, PropertyRequest, PropertyType } from "@/lib/api/types";
import { formatCurrency, formatPhone } from "@/lib/utils/format";
import { GOAL_LABEL, RESOURCE_LABEL, formatDateTime } from "../utils";
import { EmptyState } from "./empty-state";

interface Props {
  property_requests: PropertyRequest[];
  types: PropertyType[];
  cities: City[];
  neighborhoods: Neighborhood[];
}

export function PropertyRequestsList({ property_requests, types, cities, neighborhoods }: Props) {
  if (property_requests.length === 0) {
    return <EmptyState icon={Search} title="Nenhuma encomenda no momento" description="Pedidos de imóveis enviados por visitantes do portal aparecem aqui para você oferecer opções." className="py-8" />;
  }
  const name = <T extends { id: string; name: string }>(list: T[], id: string | null) => (id ? list.find((x) => x.id === id)?.name : undefined);

  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {property_requests.map((e) => {
        const range =
          e.min_value || e.max_value
            ? `${e.min_value ? formatCurrency(e.min_value) : "até"}${e.min_value && e.max_value ? " a " : " "}${e.max_value ? formatCurrency(e.max_value) : ""}`.trim()
            : null;
        const phone = e.phone.replace(/\D/g, "");
        return (
          <li key={e.id} className="card-elevated flex flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">{e.name}</p>
                <time dateTime={e.created_at} className="text-xs text-muted-foreground tabular-nums">
                  {formatDateTime(e.created_at)}
                </time>
              </div>
              <Badge className="bg-brand-soft text-brand">{GOAL_LABEL[e.goal]}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Tipo</dt>
                <dd>{e.type_name ?? name(types, e.type_id) ?? "Qualquer"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Local</dt>
                <dd>{[e.neighborhood_name ?? name(neighborhoods, e.neighborhood_id), e.city_name ?? name(cities, e.city_id)].filter(Boolean).join(", ") || "Qualquer"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Faixa de valor</dt>
                <dd>{range ?? "Não informada"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Condomínio</dt>
                <dd>{e.in_condo === null ? "Indiferente" : e.in_condo ? "Dentro" : "Fora"}</dd>
              </div>
              {e.resource && (
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Recurso</dt>
                  <dd>{RESOURCE_LABEL[e.resource]}</dd>
                </div>
              )}
            </dl>
            {e.message && <p className="text-sm text-foreground/80">{e.message}</p>}
            <div className="flex flex-wrap gap-3 pt-1 text-sm">
              <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
                <Mail className="size-3.5" aria-hidden /> {e.email}
              </a>
              {phone && (
                <a href={`tel:+55${phone}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Phone className="size-3.5" aria-hidden /> {formatPhone(e.phone)}
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
