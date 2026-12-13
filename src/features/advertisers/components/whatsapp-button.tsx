"use client";

import { IconWhatsApp } from "@/components/icons/social";
import { Button } from "@/components/ui/button";
import { linkWhatsApp } from "@/lib/utils/format";
import { recordAdvertiserClick } from "../actions";

interface Props {
  advertiserId: string;
  number: string;
  text: string;
  className?: string;
}

export function WhatsAppButton({ advertiserId, number, text, className }: Props) {
  return (
    <Button asChild size="sm" className={`bg-[#25D366] text-white hover:bg-[#1ebe5b] ${className ?? ""}`}>
      <a
        href={linkWhatsApp(number, text)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          void recordAdvertiserClick(advertiserId, "whatsapp");
        }}
      >
        <IconWhatsApp data-icon="inline-start" className="size-4" />
        WhatsApp
      </a>
    </Button>
  );
}
