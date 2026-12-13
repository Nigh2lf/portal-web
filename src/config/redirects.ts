/**
 * Redirects 301 das URLs do portal legado (`.htaccess`) para as rotas novas.
 * Slugs eram decorativos no legado: o que vale são os ids numéricos, que a API
 * mapeia por `legacy_id`. Aqui tratamos só o que dá para resolver no edge.
 */

export const LEGACY_REDIRECTS: Array<{ from: RegExp; para: (m: RegExpMatchArray) => string }> = [
  { from: /^\/principal\/?$/i, para: () => "/" },
  { from: /^\/index\.php$/i, para: () => "/" },
  { from: /^\/busca-de-imoveis\/?$/i, para: () => "/imoveis" },
  { from: /^\/lista-de-imoveis\/?$/i, para: () => "/favoritos" },
  { from: /^\/quem-somos\/?$/i, para: () => "/quem-somos" },
  { from: /^\/dicas\/?$/i, para: () => "/dicas" },
  { from: /^\/contato(-envio)?\/?$/i, para: () => "/contato" },
  { from: /^\/documentacao\/?$/i, para: () => "/integracao-xml" },
  { from: /^\/padrao-informacoes-do-xml\/?$/i, para: () => "/integracao-xml#valores-aceitos" },
  { from: /^\/imobiliarias-(em|na)-[a-z-]+\/?$/i, para: () => "/imobiliarias" },
  { from: /^\/imobiliaria\/([a-z0-9-]+)\/(\d+)\/?/i, para: (m) => `/imobiliarias/${m[1]}` },
  { from: /^\/anunciar\/?$/i, para: () => "/anunciar" },
  { from: /^\/painel\/?$/i, para: () => "/painel" },
  { from: /^\/cadastro-altera\/?$/i, para: () => "/painel/perfil" },
  { from: /^\/alterar-senha\/?$/i, para: () => "/painel/senha" },
  { from: /^\/ofertas-recebidas\/?$/i, para: () => "/painel/ofertas" },
  { from: /^\/meus-imoveis(\/.*)?$/i, para: () => "/painel/imoveis" },
  { from: /^\/imoveis-fotos\/(\d+)\/?$/i, para: (m) => `/painel/imoveis/legado-${m[1]}/fotos` },
  { from: /^\/incluir-imovel\/?$/i, para: () => "/painel/imoveis/novo" },
  { from: /^\/imovel-altera\/(\d+)\/(\d+)\/.*$/i, para: (m) => `/painel/imoveis/legado-${m[2]}/editar` },
  { from: /^\/planos\/?$/i, para: () => "/planos" },
  { from: /^\/recuperar-senha\/?$/i, para: () => "/recuperar-senha" },
  { from: /^\/cadastre-se\/?$/i, para: () => "/cadastro" },
  { from: /^\/blog(-posts)?\/?$/i, para: () => "/blog" },
  { from: /^\/blog-post-detalhe\/(\d+)\/([a-z0-9-]+)\/?$/i, para: (m) => `/blog/${m[2]}` },
  { from: /^\/encomenda-de-imoveis\/?$/i, para: () => "/encomendar" },
  { from: /^\/encomenda-de-imoveis-parceiro\/?$/i, para: () => "/encomendar/parceiro" },
  { from: /^\/mapa-do-site\/?$/i, para: () => "/mapa-do-site" },
  { from: /^\/estatistica-imobiliaria\/.*$/i, para: () => "/painel/estatisticas" },
  { from: /^\/relatorio-importacao\/.*$/i, para: () => "/painel/importacao" },
  { from: /^\/busca-de-imoveis\/(\d+)\/(\d+)\/([a-z0-9-]+)\/?$/i, para: (m) => `/imovel/legado-${m[2]}` },
  { from: /^\/busca-de-imoveis\/[a-z0-9-]+\/(\d)\/[a-z0-9-]+\/(\d+)\/?$/i, para: (m) => `/imoveis?objetivo=${legacyGoal(m[1]!)}&pagina=${m[2]}` },
  { from: /^\/imovel\/[a-z0-9-]+\/(\d+)\/(\d+)\/?$/i, para: (m) => `/imoveis?objetivo=${legacyGoal(m[1]!)}&tipo_id=${m[2]}` },
  { from: /^\/imovel\/[a-z0-9-]+\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/?$/i, para: (m) => `/imoveis?objetivo=${legacyGoal(m[1]!)}&tipo_id=${m[2]}&cidade_id=${m[3]}&bairro_id=${m[4]}` },
  { from: /^\/busca-de-imoveis-bairro\/(\d+)\/(\d+)\/[a-z0-9-]+\/?$/i, para: (m) => `/imoveis?cidade_id=${m[2]}&bairro_id=${m[1]}` },
  { from: /^\/mais-procurados\/(\d+)\/(\d+)\/(\d+)\/(\d+)\/.*$/i, para: (m) => `/imoveis?objetivo=${legacyGoal(m[3]!)}&tipo_id=${m[4]}&cidade_id=${m[2]}&bairro_id=${m[1]}` },
  { from: /^\/objetivo\/(\d+)\/.*$/i, para: (m) => `/imoveis?objetivo=${legacyGoal(m[1]!)}` },
  { from: /^\/tipo-do-imovel\/(\d+)\/.*$/i, para: (m) => `/imoveis?tipo_id=${m[1]}` },
  { from: /^\/cidade\/[a-z0-9-]+\/(\d+)\/?$/i, para: (m) => `/imoveis?cidade_id=${m[1]}` },
  { from: /^\/cidade\/(\d+)\/[a-z0-9-]+\/?$/i, para: (m) => `/imoveis?cidade_id=${m[1]}` },
  { from: /^\/bairro\/(\d+)\/.*$/i, para: (m) => `/imoveis?bairro_id=${m[1]}` },
  { from: /^\/sair\/?$/i, para: () => "/api/auth/logout" },
  { from: /^\/mobile(\/.*)?$/i, para: (m) => m[1] ?? "/" },
  { from: /^\/landing2?\/?$/i, para: () => "/anunciar" },
  { from: /^\/[A-Za-z]+\.php$/, para: () => "/" },
];

function legacyGoal(id: string) {
  return id === "2" ? "alugar" : id === "3" ? "temporada" : "comprar";
}

export function resolveLegacyRedirect(pathname: string): string | null {
  const current = pathname.replace(/\/+$/, "") || "/";
  for (const r of LEGACY_REDIRECTS) {
    const m = pathname.match(r.from);
    if (!m) continue;
    const destination = r.para(m);
    const destinationPath = destination.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
    return destinationPath === current ? null : destination;
  }
  return null;
}
