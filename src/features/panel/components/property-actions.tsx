"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, ImageIcon, Loader2, MoreHorizontal, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Property } from "@/lib/api/types";
import { toggleActiveAction, deletePropertyAction } from "../actions";
import { linkPreview } from "../utils";

interface Props {
  property: Pick<Property, "id" | "code" | "title" | "slug" | "active">;
}

export function PropertyActions({ property }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirmDeletion, setConfirmDeletion] = useState(false);

  function toggle() {
    start(async () => {
      const r = await toggleActiveAction(property.id);
      if (r.ok) toast.success(r.message);
      else toast.error(r.message ?? "Não foi possível alterar o status.");
      router.refresh();
    });
  }

  function remove() {
    start(async () => {
      const r = await deletePropertyAction(property.id);
      setConfirmDeletion(false);
      if (r.ok) toast.success(r.message ?? "Imóvel excluído.");
      else toast.error(r.message ?? "Não foi possível excluir o imóvel.");
      router.refresh();
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Ações do imóvel ${property.code}`} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <MoreHorizontal />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>Imóvel {property.code}</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link href={`/painel/imoveis/${property.id}/editar`}>
              <Pencil /> Editar
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/painel/imoveis/${property.id}/fotos`}>
              <ImageIcon /> Fotos
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={linkPreview(property)} target="_blank" rel="noopener noreferrer">
              <Eye /> Pré-visualizar
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={toggle}>
            {property.active ? (
              <>
                <PowerOff /> Desativar
              </>
            ) : (
              <>
                <Power /> Ativar
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirmDeletion(true)}>
            <Trash2 /> Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirmDeletion} onOpenChange={setConfirmDeletion}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir imóvel {property.code}?</DialogTitle>
            <DialogDescription>
              Esta ação remove o anúncio, as fotos e as estatísticas de <strong>{property.title}</strong>. Não é possível desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={pending}>
                Cancelar
              </Button>
            </DialogClose>
            <Button variant="destructive" onClick={remove} disabled={pending}>
              {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Trash2 data-icon="inline-start" />}
              Excluir definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
