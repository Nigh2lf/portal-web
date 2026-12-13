"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { startNavigation } from "@/components/layout/navigation-progress";

/**
 * Seletor de portal para desenvolvimento: grava `?portal=` que o proxy
 * converte em cookie. Em produção o portal vem do domínio e isto não aparece.
 */
export function PortalSwitcher({ current, portals }: { current: string; portals: Array<{ slug: string; name: string }> }) {
  const router = useRouter();
  if (process.env.NODE_ENV === "production") return null;
  return (
    <label className="flex items-center gap-2">
      <Globe className="size-3.5" aria-hidden />
      <span className="sr-only">Trocar portal (dev)</span>
      <select
        value={current}
        onChange={(e) => {
          startNavigation();
          router.push(`/?portal=${e.target.value}`);
        }}
        className="rounded border border-white/20 bg-transparent px-2 py-1 text-xs text-brand-foreground/80"
      >
        {portals.map((p) => (
          <option key={p.slug} value={p.slug} className="text-foreground">
            {p.name}
          </option>
        ))}
      </select>
    </label>
  );
}
