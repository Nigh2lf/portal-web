<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Identificadores em inglês

**Todo nome que faz parte do código é em inglês:** arquivos e pastas (`kebab-case`),
componentes, funções, hooks, tipos, interfaces, propriedades, parâmetros,
variáveis e constantes.

Português fica só no texto para pessoas: rótulos e mensagens de tela, comentários,
JSDoc, documentação e commits.

```tsx
// ✅
export function DeleteButton({ label, onConfirm }: DeleteButtonProps) {}
const formatted = formatDate(lead.created_at);

// ❌
export function BotaoExcluir({ rotulo, aoConfirmar }: BotaoExcluirProps) {}
const formatada = formatarData(lead.created_at);
```

Ficam em português, porque são URL ou dado, não identificador:

- pastas de rota em `src/app` (`/imoveis`, `/imobiliarias`, `/painel`) e os
  parâmetros de busca na URL (`?cidade=`, `?quartos=`, `?ordenacao=`): são
  endereços públicos, indexados e com links de fora;
- valores de dados (`"comprar" | "alugar" | "temporada"`, `"destaque"`,
  `"imobiliaria"`), nomes de cookie, actions do reCAPTCHA e ids de HTML;
- textos de tela.

O modelo de domínio do site (`src/lib/api/types.ts`) é em inglês e em
`snake_case`, com os mesmos termos da API sempre que o conceito é o mesmo
(`sale_price`, `neighborhood_id`, `created_at`). O que traduz a URL em
português para o modelo é `src/lib/search/filters.ts`.

Ao tocar num arquivo que ainda tenha nome em português, renomeie junto. Em
renomeação em massa, use o serviço de linguagem do TypeScript (rename do editor
ou ts-morph), nunca regex: regex não distingue o identificador do texto de tela.
Depois de renomear propriedade, procure o nome antigo como string (`register("…")`,
`name="…"`, `path: ["…"]` do zod, mapas de erro): o compilador não vê todas.
