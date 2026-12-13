"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eraser, Hash, LoaderCircle, Search, SlidersHorizontal } from "lucide-react";
import type { Bairro, BuscaFiltros, Cidade, ImovelTipo } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { iniciarNavegacao } from "@/components/layout/navegacao-progresso";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { linkBusca } from "@/lib/busca/filtros";
import { cn } from "@/lib/utils";
import {
  AreaRange,
  CONDOMINIO,
  CountChips,
  type EstadoBusca,
  FaixaPreco,
  PropertyTypeSelect,
  SelectBairros,
  SelectCampo,
  SeletorObjetivo,
  estadoInicial,
  totalFiltrosAtivos,
  useBairros,
} from "./campos-busca";

export interface FiltrosBuscaProps {
  filtros: BuscaFiltros;
  tipos: ImovelTipo[];
  cidades: Cidade[];
  /** Bairros da cidade atual (ou da cidade padrão quando o portal não exibe cidade). */
  bairros: Bairro[];
  valorMaximo: number;
  exibirCidade: boolean;
  cidadePadraoSlug: string;
  /** Rota base dos resultados. */
  base?: string;
  /** Hotsite: restringe bairros ao anunciante. */
  anuncianteId?: string;
  /** `lateral`: coluna fixa (lg+). `gaveta`: botão que abre um Sheet (mobile). */
  modo?: "lateral" | "gaveta";
  className?: string;
}

/**
 * Filtros da busca: coluna lateral em `lg+` e gaveta (Sheet) no mobile.
 * O estado local só existe até "Aplicar"; a URL é a fonte de verdade.
 */
export function FiltrosBusca({ modo = "lateral", className, ...props }: FiltrosBuscaProps) {
  const [aberto, setAberto] = useState(false);
  const ativos = totalFiltrosAtivos(estadoInicial(props.filtros));

  if (modo === "gaveta") {
    return (
      <Sheet open={aberto} onOpenChange={setAberto}>
        <SheetTrigger asChild>
          <Button variant="outline" className={cn("bg-card h-9", className)}>
            <SlidersHorizontal data-icon="inline-start" />
            Filtros
            {ativos > 0 && (
              <span className="bg-brand text-brand-foreground ml-1 rounded-full px-1.5 py-0.5 text-[11px] leading-none">
                {ativos}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[92vw] gap-0 sm:max-w-md">
          <SheetHeader className="px-5 pb-3">
            <SheetTitle className="text-brand">Filtrar imóveis</SheetTitle>
            <SheetDescription>Refine a busca e toque em aplicar.</SheetDescription>
          </SheetHeader>
          <FormularioFiltros {...props} prefixo="g" aoAplicar={() => setAberto(false)} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside className={className} aria-label="Filtros da busca">
      <PainelLateral>
        <h2 className="font-heading flex shrink-0 items-center gap-2 px-5 pt-5 pb-3 text-base font-semibold">
          <SlidersHorizontal className="text-brand size-4" aria-hidden />
          Filtrar imóveis
        </h2>
        <FormularioFiltros {...props} prefixo="l" />
      </PainelLateral>
    </aside>
  );
}

const MARGEM_INFERIOR = 16;

/**
 * Bloco fixo da coluna lateral, com altura limitada ao que sobra da tela abaixo dele:
 * os campos rolam por dentro e o rodapé ("Aplicar") fica sempre visível. No topo da
 * página o bloco começa abaixo do título, então a altura acompanha a rolagem até ele
 * grudar; o `max-h` do CSS vale até a hidratação.
 */
function PainelLateral({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let quadro = 0;
    const ajustar = () => {
      quadro = 0;
      const topo = Math.max(el.getBoundingClientRect().top, 0);
      el.style.maxHeight = `${window.innerHeight - topo - MARGEM_INFERIOR}px`;
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(ajustar);
    };
    ajustar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="card-elevated sticky top-24 flex max-h-[calc(100dvh-7rem)] flex-col overflow-hidden"
    >
      {children}
    </div>
  );
}

function FormularioFiltros({
  filtros,
  tipos,
  cidades,
  bairros: bairrosIniciais,
  valorMaximo,
  exibirCidade,
  cidadePadraoSlug,
  base = "/imoveis",
  anuncianteId,
  aoAplicar,
  prefixo,
}: FiltrosBuscaProps & { aoAplicar?: () => void; prefixo: string }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const [estado, setEstado] = useState<EstadoBusca>(() =>
    estadoInicial({
      ...filtros,
      cidade: filtros.cidade ?? (filtros.bairros?.length ? cidadePadraoSlug : undefined),
    }),
  );
  const cidadeEfetiva = exibirCidade ? estado.cidade : (estado.cidade ?? cidadePadraoSlug);
  const { bairros, carregando } = useBairros(cidadeEfetiva, bairrosIniciais, anuncianteId);

  const set = (parcial: Partial<EstadoBusca>) => setEstado((e) => ({ ...e, ...parcial }));

  function aplicar(e?: React.FormEvent) {
    e?.preventDefault();
    const final: Partial<BuscaFiltros> = { ...estado, ordenacao: filtros.ordenacao, pagina: 1 };
    // Bairro sem cidade é ambíguo (ex.: "Centro"): fixa a cidade padrão do portal.
    if (final.bairros?.length && !final.cidade) final.cidade = cidadePadraoSlug;
    iniciarNavegacao();
    iniciar(() => {
      router.push(linkBusca(final, base));
      aoAplicar?.();
    });
  }

  function limpar() {
    setEstado(estadoInicial({ objetivo: estado.objetivo }));
    iniciarNavegacao();
    iniciar(() => {
      router.push(linkBusca({ objetivo: estado.objetivo }, base));
      aoAplicar?.();
    });
  }

  return (
    <form onSubmit={aplicar} className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 [scrollbar-width:thin] grid-cols-[minmax(0,1fr)] content-start gap-4 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">
        <SeletorObjetivo
          valor={estado.objetivo}
          onChange={(o) => set({ objetivo: o, valor_min: undefined, valor_max: undefined })}
          tamanho="sm"
          className="w-full"
        />

        <PropertyTypeSelect
          id={`${prefixo}-tipo`}
          types={tipos}
          value={estado.tipos ?? []}
          onChange={(v) => set({ tipos: v })}
          withTags
        />

        {exibirCidade && (
          <SelectCampo
            id={`${prefixo}-cidade`}
            label="Cidade"
            valor={estado.cidade}
            onChange={(v) => set({ cidade: v, bairros: [] })}
            opcoes={cidades.map((c) => ({ valor: c.slug, label: c.nome }))}
            placeholder="Todas as cidades"
          />
        )}

        <SelectBairros
          id={`${prefixo}-bairro`}
          bairros={bairros}
          valor={estado.bairros ?? []}
          onChange={(v) => set({ bairros: v })}
          placeholder={cidadeEfetiva ? "Todos os bairros" : "Escolha a cidade"}
          carregando={carregando}
          desabilitado={!cidadeEfetiva}
          comEtiquetas
        />

        <SelectCampo
          id={`${prefixo}-condominio`}
          label="Condomínio"
          valor={estado.condominio}
          onChange={(v) => set({ condominio: v as EstadoBusca["condominio"] })}
          opcoes={CONDOMINIO}
          placeholder="Indiferente"
        />

        <CountChips label="Quartos" value={estado.quartos} onChange={(q) => set({ quartos: q })} />

        <CountChips label="Vagas de garagem" value={estado.vagas} onChange={(v) => set({ vagas: v })} />

        <FaixaPreco
          objetivo={estado.objetivo}
          maximo={valorMaximo}
          valorMin={estado.valor_min}
          valorMax={estado.valor_max}
          onChange={(min, max) => set({ valor_min: min, valor_max: max })}
        />

        <AreaRange
          id={`${prefixo}-area`}
          min={estado.area_min}
          max={estado.area_max}
          onChange={(min, max) => set({ area_min: min, area_max: max })}
        />

        <div className="grid gap-1.5">
          <Label htmlFor={`${prefixo}-codigo`}>Código do imóvel</Label>
          <div className="relative">
            <Hash
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
              aria-hidden
            />
            <Input
              id={`${prefixo}-codigo`}
              value={estado.codigo ?? ""}
              onChange={(e) => set({ codigo: e.target.value || undefined })}
              placeholder="Ex.: PI1234"
              className="bg-card h-10 pl-8"
            />
          </div>
        </div>
      </div>

      <div className="bg-card flex shrink-0 gap-2 border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_16px_-12px_rgb(0_0_0/0.2)]">
        <Button type="button" variant="ghost" size="lg" onClick={limpar} disabled={pendente} className="px-3">
          <Eraser data-icon="inline-start" />
          Limpar
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={pendente}
          className="bg-cta text-cta-foreground hover:bg-cta/90 flex-1"
        >
          {pendente ? (
            <LoaderCircle data-icon="inline-start" className="animate-spin" />
          ) : (
            <Search data-icon="inline-start" />
          )}
          Aplicar filtros
        </Button>
      </div>
    </form>
  );
}
