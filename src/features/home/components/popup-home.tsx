"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { Advertisement } from "@/lib/api/types";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const KEY = "popup_home_visto";

/** Popup publicitário exibido uma vez por sessão (categoria `popup_home`). */
export function PopupHome({ ad }: { ad: Advertisement | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ad) return;
    try {
      if (sessionStorage.getItem(KEY) === ad.id) return;
      sessionStorage.setItem(KEY, ad.id);
    } catch {
      /* sem sessionStorage: mostra mesmo assim */
    }
    const t = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(t);
  }, [ad]);

  if (!ad) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl [&_[data-slot=dialog-close]]:bg-white/90 [&_[data-slot=dialog-close]]:hover:bg-white">
        <DialogTitle className="sr-only">{ad.name}</DialogTitle>
        <DialogDescription className="sr-only">Publicidade</DialogDescription>
        <a href={ad.link} target={ad.new_tab ? "_blank" : undefined} rel="noopener noreferrer sponsored" className="relative block aspect-[4/3] bg-muted sm:aspect-[5/4]" aria-label={`Publicidade: ${ad.name}`} onClick={() => setOpen(false)}>
          <Image src={ad.image_url} alt={ad.name} fill sizes="(min-width: 640px) 576px, 100vw" className="object-cover" />
          <span className="absolute bottom-2 left-2 rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">Publicidade</span>
        </a>
      </DialogContent>
    </Dialog>
  );
}
