"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IconWhatsApp } from "@/components/icons/social";

interface Props {
  url: string;
  title: string;
}

export function Share({ url, title }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copiado!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  async function nativeShare() {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* usuário cancelou */
      }
    } else {
      await copy();
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <Button type="button" variant="outline" size="sm" onClick={copy} aria-label="Copiar link do imóvel">
        {copied ? <Check data-icon="inline-start" className="text-success" /> : <Link2 data-icon="inline-start" />}
        {copied ? "Copiado" : "Copiar link"}
      </Button>
      <Button asChild variant="outline" size="sm">
        <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} — ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no WhatsApp">
          <IconWhatsApp data-icon="inline-start" className="size-4 text-[#25D366]" />
          WhatsApp
        </a>
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" onClick={nativeShare} aria-label="Compartilhar" className="sm:hidden">
        <Share2 />
      </Button>
    </div>
  );
}
