"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImageIcon, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { PropertyPhoto } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { setMainPhotoAction, removePhotoAction, removeAllPhotosAction, reorderPhotosAction } from "../actions";
import { EmptyState } from "./empty-state";
import { PropertyImage } from "./property-image";

interface Props {
  propertyId: string;
  photos: PropertyPhoto[];
}

export function PhotosManager({ propertyId, photos }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const sorted = [...photos].sort((a, b) => a.order - b.order);

  function run(key: string, fn: () => Promise<{ ok: boolean; message?: string }>, silent = false) {
    setBusy(key);
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (!silent) toast.success(r.message);
      } else toast.error(r.message ?? "Não foi possível concluir a ação.");
      router.refresh();
      setBusy(null);
    });
  }

  function move(idx: number, delta: -1 | 1) {
    const destination = idx + delta;
    if (destination < 0 || destination >= sorted.length) return;
    const ids = sorted.map((f) => f.id);
    [ids[idx], ids[destination]] = [ids[destination]!, ids[idx]!];
    run(`mover-${sorted[idx]!.id}`, () => reorderPhotosAction(propertyId, ids), true);
  }

  if (sorted.length === 0) {
    return <EmptyState icon={ImageIcon} title="Este imóvel ainda não tem fotos" description="Anúncios com fotos recebem muito mais contatos. Use o envio abaixo para adicionar." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">A foto marcada como principal é a capa do anúncio. Use as setas para definir a ordem na galeria.</p>
        <Button variant="destructive" size="sm" onClick={() => setConfirmAll(true)} disabled={pending}>
          <Trash2 data-icon="inline-start" /> Remover todas
        </Button>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Fotos do imóvel">
        {sorted.map((f, idx) => {
          const isBusy = busy?.endsWith(f.id) ?? false;
          return (
            <li key={f.id} className={cn("card-elevated group relative flex flex-col overflow-hidden", f.main && "ring-2 ring-brand")}>
              <PropertyImage src={f.mini_url || f.url} alt={`Foto ${idx + 1}`} className="aspect-[4/3] w-full" sizes="(min-width:1024px) 240px, 45vw" priority={idx < 4} />
              <div className="absolute top-2 left-2 flex gap-1">
                <Badge variant="secondary" className="bg-background/90 tabular-nums">
                  {idx + 1}
                </Badge>
                {f.main && (
                  <Badge className="bg-brand text-brand-foreground">
                    <Star className="fill-current" aria-hidden /> Principal
                  </Badge>
                )}
              </div>
              {isBusy && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                  <Loader2 className="size-6 animate-spin text-brand" aria-label="Processando" />
                </div>
              )}
              <div className="flex items-center justify-between gap-1 p-2">
                <div className="flex gap-0.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon-sm" onClick={() => move(idx, -1)} disabled={pending || idx === 0} aria-label={`Mover foto ${idx + 1} para antes`}>
                        <ArrowUp />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Mover para antes</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon-sm" onClick={() => move(idx, 1)} disabled={pending || idx === sorted.length - 1} aria-label={`Mover foto ${idx + 1} para depois`}>
                        <ArrowDown />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Mover para depois</TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex gap-0.5">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => run(`principal-${f.id}`, () => setMainPhotoAction(propertyId, f.id))}
                        disabled={pending || f.main}
                        aria-pressed={f.main}
                        aria-label={f.main ? `Foto ${idx + 1} é a principal` : `Definir foto ${idx + 1} como principal`}
                      >
                        <Star className={cn(f.main && "fill-highlight text-highlight")} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{f.main ? "Foto principal" : "Definir como principal"}</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => run(`remover-${f.id}`, () => removePhotoAction(propertyId, f.id))} disabled={pending} aria-label={`Remover foto ${idx + 1}`}>
                        <Trash2 />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Remover foto</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={confirmAll} onOpenChange={setConfirmAll}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remover todas as fotos?</DialogTitle>
            <DialogDescription>As {sorted.length} fotos deste imóvel serão apagadas. O anúncio ficará sem imagens até que você envie novas.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => {
                setConfirmAll(false);
                run("todas", () => removeAllPhotosAction(propertyId));
              }}
            >
              <Trash2 data-icon="inline-start" /> Remover todas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
