"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { startNavigation } from "@/components/layout/navigation-progress";
import { Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { City, PropertyType } from "@/lib/api/types";
import type { MyPropertiesFilters } from "@/lib/api/repository";
import { GOAL_LABEL, queryFrom } from "../utils";

const ALL = "__todos";

interface Props {
  filters: MyPropertiesFilters;
  types: PropertyType[];
  cities: City[];
}

export function PropertiesFilters({ filters, types, cities }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function apply(changes: Partial<Record<"busca" | "objetivo" | "status" | "tipo" | "cidade", string | undefined>>) {
    const next = {
      busca: filters.search,
      goal: filters.goal,
      status: filters.status,
      tipo: filters.type,
      cidade: filters.city,
      ...changes,
    };
    startNavigation();
    start(() => router.push(`/painel/imoveis${queryFrom(next)}`));
  }

  const selectValue = (v: string | undefined) => v ?? ALL;
  const fromSelect = (v: string) => (v === ALL ? undefined : v);
  const hasFilter = Boolean(filters.search || filters.goal || filters.status || filters.type || filters.city);

  return (
    <form
      role="search"
      aria-label="Filtrar meus imóveis"
      onSubmit={(e) => {
        e.preventDefault();
        const search = String(new FormData(e.currentTarget).get("busca") ?? "").trim();
        apply({ busca: search || undefined });
      }}
      className="card-elevated grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] md:items-end"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="f-busca">Código ou título</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          {/* Não controlado: a chave reinicia o valor quando a URL muda. */}
          <Input key={filters.search ?? ""} id="f-busca" name="busca" defaultValue={filters.search ?? ""} placeholder="Ex.: AP-102" className="pl-8" maxLength={80} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="f-objetivo">Objetivo</Label>
        <Select value={selectValue(filters.goal)} onValueChange={(v) => apply({ objetivo: fromSelect(v) })}>
          <SelectTrigger id="f-objetivo" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {(Object.keys(GOAL_LABEL) as Array<keyof typeof GOAL_LABEL>).map((o) => (
              <SelectItem key={o} value={o}>
                {GOAL_LABEL[o]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="f-status">Status</Label>
        <Select value={selectValue(filters.status)} onValueChange={(v) => apply({ status: fromSelect(v) })}>
          <SelectTrigger id="f-status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            <SelectItem value="ativo">Ativos</SelectItem>
            <SelectItem value="inativo">Inativos</SelectItem>
            <SelectItem value="rascunho">Rascunhos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="f-tipo">Tipo</Label>
        <Select value={selectValue(filters.type)} onValueChange={(v) => apply({ tipo: fromSelect(v) })}>
          <SelectTrigger id="f-tipo" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos</SelectItem>
            {types.map((t) => (
              <SelectItem key={t.id} value={t.slug}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="f-cidade">Cidade</Label>
        <Select value={selectValue(filters.city)} onValueChange={(v) => apply({ cidade: fromSelect(v) })}>
          <SelectTrigger id="f-cidade" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas</SelectItem>
            {cities.map((c) => (
              <SelectItem key={c.id} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" variant="secondary" size="sm" className="h-8" disabled={pending}>
          {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Search data-icon="inline-start" />}
          Filtrar
        </Button>
        {hasFilter && (
          <Button type="button" variant="ghost" size="icon-sm" className="h-8" aria-label="Limpar filtros" onClick={() => {
              startNavigation();
              start(() => router.push("/painel/imoveis"));
            }}>
            <X />
          </Button>
        )}
      </div>
    </form>
  );
}
