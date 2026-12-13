import type { UserSession } from "@/lib/api/types";

export type PanelNavIcon = "resumo" | "cadastro" | "imoveis" | "ofertas" | "estatisticas" | "importacao" | "senha";

export interface PanelNavItem {
  label: string;
  href: string;
  /** Chave resolvida para o ícone no client (componentes não atravessam a fronteira server → client). */
  icon: PanelNavIcon;
  /** Quando true, o item só fica ativo em correspondência exata do pathname. */
  exact?: boolean;
}

/**
 * Menu do painel. Regra herdada do legado (`Painel.php`): anunciantes com
 * carga automática (URL_XML) não editam cadastro nem imóveis pelo site.
 */
export function panelNavItems(session: Pick<UserSession, "auto_import">): PanelNavItem[] {
  const items: PanelNavItem[] = [{ label: "Resumo", href: "/painel", icon: "resumo", exact: true }];
  if (!session.auto_import) {
    items.push({ label: "Meu cadastro", href: "/painel/perfil", icon: "cadastro" });
    items.push({ label: "Meus imóveis", href: "/painel/imoveis", icon: "imoveis" });
  }
  items.push({ label: "Ofertas recebidas", href: "/painel/ofertas", icon: "ofertas" });
  items.push({ label: "Estatísticas", href: "/painel/estatisticas", icon: "estatisticas" });
  if (session.auto_import) items.push({ label: "Importação XML", href: "/painel/importacao", icon: "importacao" });
  items.push({ label: "Trocar senha", href: "/painel/senha", icon: "senha" });
  return items;
}
