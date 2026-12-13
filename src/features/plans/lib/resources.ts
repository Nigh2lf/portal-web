import type { Plan } from "@/lib/api/types";
import { formatCurrency, formatNumber } from "@/lib/utils/format";

export interface PlanResource {
  key: string;
  label: string;
  description: string;
  /** Texto (ou boolean) a exibir para o plano. */
  value: (p: Plan) => string | boolean;
}

/** Linhas da tabela de planos (paridade com `Planos.php`, com tooltips do legado como `descricao`). */
export const PLAN_RESOURCES: PlanResource[] = [
  { key: "imoveis", label: "Anúncios ativos", description: "Quantidade de imóveis permitidos", value: (p) => (p.properties >= 99999 ? "Ilimitados" : formatNumber(p.properties)) },
  { key: "fotos", label: "Fotos por anúncio", description: "Quantidade de imagens que podem ser publicadas em cada anúncio", value: (p) => (p.photos >= 99999 ? "Ilimitadas" : formatNumber(p.photos)) },
  { key: "destaques", label: "Destaques", description: "Anúncios em destaque aparecem nas primeiras posições da lista de imóveis", value: (p) => (p.featured > 0 ? formatNumber(p.featured) : false) },
  { key: "pagina_imobiliaria", label: "Página de imobiliárias", description: "Apareça na página das imobiliárias e corretores", value: (p) => p.agency_page },
  { key: "encomenda", label: "Encomendas de imóveis", description: "Receba encomendas de imóveis diretamente no seu e-mail", value: (p) => p.property_request },
  { key: "hotsite", label: "Hotsite", description: "Tenha um site somente com os seus imóveis dentro do portal", value: (p) => p.hotsite },
];

export function planPrice(p: Plan) {
  if (p.monthly_price === null) return { principal: "Sob consulta", suffix: "" };
  if (p.monthly_price === 0) return { principal: "Grátis", suffix: "" };
  return { principal: formatCurrency(p.monthly_price), suffix: "/mês" };
}

export const PLAN_DESCRIPTIONS: Record<string, string> = {
  gratis: "Para o proprietário que quer anunciar um único imóvel.",
  bronze: "Sua porta de entrada no mercado imobiliário.",
  prata: "Para uma divulgação mais expressiva.",
  ouro: "O melhor custo-benefício. Um posicionamento profissional.",
  max: "Para grandes carteiras e integração automática via XML.",
};

export const PLANS_NOTE = "Contrato mensal com renovação automática, sem fidelidade. Valores sujeitos a alteração sem aviso prévio.";
