"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Megaphone, UserRound } from "lucide-react";
import type { Portal, UserSession } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { NavLinks } from "./nav-links";

export function MobileMenu({ portal, session }: { portal: Portal; session: UserSession | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Abrir menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px]">
        <SheetHeader>
          <SheetTitle className="text-brand">{portal.name}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-1 px-4">
          <NavLinks items={portal.menu} vertical onNavigate={close} />
          <Separator className="my-3" />
          {session ? (
            <Button asChild variant="outline" onClick={close}>
              <Link href="/painel">
                <UserRound data-icon="inline-start" />
                Meu painel
              </Link>
            </Button>
          ) : (
            <Button asChild variant="outline" onClick={close}>
              <Link href="/anunciar">Entrar</Link>
            </Button>
          )}
          <Button asChild className="mt-2 bg-cta text-cta-foreground hover:bg-cta/90" onClick={close}>
            <Link href={session ? "/painel/imoveis/novo" : "/anunciar"}>
              <Megaphone data-icon="inline-start" />
              Anunciar imóvel
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
