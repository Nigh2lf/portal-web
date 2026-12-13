"use client";

import { useState } from "react";
import { Home, MessageSquareText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Neighborhood, City, PropertyType } from "@/lib/api/types";
import { PropertyRequestForm } from "@/features/property-request/components/property-request-form";
import { ContactForm } from "./contact-form";

export type ContactMode = "contato" | "encomenda";

interface Props {
  initialMode: ContactMode;
  initialSubject?: string;
  types: PropertyType[];
  cities: City[];
  initialNeighborhoods: Neighborhood[];
}

/** Dois modos do `Contato.php` (radio "Contato" / "Encomenda") como abas. */
export function ContactTabs({ initialMode, initialSubject, types, cities, initialNeighborhoods }: Props) {
  const [mode, setMode] = useState<ContactMode>(initialMode);
  return (
    <Tabs value={mode} onValueChange={(v) => setMode(v as ContactMode)} className="gap-6">
      <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl p-1 group-data-horizontal/tabs:h-auto">
        <TabsTrigger value="contato" className="h-10 rounded-lg text-sm sm:text-base">
          <MessageSquareText data-icon="inline-start" />
          Fale conosco
        </TabsTrigger>
        <TabsTrigger value="encomenda" className="h-10 rounded-lg text-sm sm:text-base">
          <Home data-icon="inline-start" />
          Encomendar imóvel
        </TabsTrigger>
      </TabsList>
      <TabsContent value="contato">
        <ContactForm initialSubject={initialSubject} />
      </TabsContent>
      <TabsContent value="encomenda">
        <PropertyRequestForm types={types} cities={cities} initialNeighborhoods={initialNeighborhoods} />
      </TabsContent>
    </Tabs>
  );
}
