"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, LoaderCircle } from "lucide-react";
import type { SearchFilters, Sorting } from "@/lib/api/types";
import { startNavigation } from "@/components/layout/navigation-progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORTINGS, searchLink } from "@/lib/search/filters";

interface Props {
  filters: SearchFilters;
  base?: string;
}

export function SortingSelect({ filters, base = "/imoveis" }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ArrowUpDown className="size-4" aria-hidden />}
      <span className="hidden sm:inline">Ordenar por</span>
      <Select value={filters.sorting} onValueChange={(v) => {
          startNavigation();
          start(() => router.push(searchLink({ ...filters, sorting: v as Sorting, page: 1 }, base)));
        }}
      >
        <SelectTrigger className="h-9 min-w-40 bg-card" aria-label="Ordenar por" disabled={pending}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {SORTINGS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
