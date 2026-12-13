"use client";

import { useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { PanelNavItem } from "../nav-items";
import { PanelNav } from "./panel-nav";

interface Props {
  items: PanelNavItem[];
  portalName: string;
  notice?: React.ReactNode;
}

export function MobileNav({ items, portalName, notice }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Abrir menu do painel" className="lg:hidden">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[85vw] max-w-xs gap-0 p-0">
        <SheetHeader className="border-b">
          <SheetTitle>Painel do anunciante</SheetTitle>
          <SheetDescription>{portalName}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-3">
          <PanelNav items={items} onNavigate={() => setOpen(false)} />
          {notice && <div className="mt-4">{notice}</div>}
        </div>
        <div className="border-t p-3">
          <Button type="submit" form="form-sair" variant="outline" className="w-full">
            <LogOut data-icon="inline-start" /> Sair
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
