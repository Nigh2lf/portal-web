"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, FileDown, Inbox, KeyRound, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PanelNavIcon, PanelNavItem } from "../nav-items";

const ICONS: Record<PanelNavIcon, LucideIcon> = {
  resumo: LayoutDashboard,
  cadastro: UserRound,
  imoveis: Building2,
  ofertas: Inbox,
  estatisticas: BarChart3,
  importacao: FileDown,
  senha: KeyRound,
};

interface Props {
  items: PanelNavItem[];
  onNavigate?: () => void;
  className?: string;
}

export function PanelNav({ items, onNavigate, className }: Props) {
  const pathname = usePathname();
  return (
    <nav aria-label="Painel do anunciante" className={cn("flex flex-col gap-1", className)}>
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-brand text-brand-foreground shadow-sm" : "text-foreground/75 hover:bg-brand-soft hover:text-brand",
            )}
          >
            <Icon className="size-4.5 shrink-0" aria-hidden />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
