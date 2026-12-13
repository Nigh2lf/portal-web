"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import type { AdvertiserSummary } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { IconWhatsApp } from "@/components/icons/social";
import { recordClick } from "@/features/properties/actions";
import { formatPhone, initials, linkWhatsApp, hidePhone } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface Props {
  advertiser: AdvertiserSummary;
  portalName: string;
  /** Contexto de um imóvel (detalhe): registra o clique no imóvel e monta o texto do WhatsApp. */
  propertyId?: string;
  code?: string;
  /** Mostra link "Ver todos os imóveis" para o hotsite quando o anunciante tem um. */
  linkHotsite?: boolean;
  /** Exibe endereço, site e e-mail (cabeçalho do hotsite). */
  complete?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const KIND_LABEL = { proprietario: "Proprietário", corretor: "Corretor", imobiliaria: "Imobiliária" } as const;

export function AdvertiserBox({ advertiser: a, portalName, propertyId, code, linkHotsite = true, complete, className, children }: Props) {
  const [revealed, setRevealed] = useState(false);
  const whatsappText = code ? `Olá, vi o imóvel ${code} no ${portalName} e gostaria de mais informações.` : `Olá, vi seus imóveis no ${portalName} e gostaria de mais informações.`;

  function revealPhone() {
    setRevealed(true);
    void recordClick({ propertyId, advertiserId: a.id, type: "telefone" });
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-center gap-3">
        <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-foreground/10">
          {a.logo_url ? (
            <Image src={a.logo_url} alt={a.name} width={64} height={64} className="size-full object-contain p-1" />
          ) : (
            <span className="flex size-full items-center justify-center bg-brand-soft text-base font-semibold text-brand">{initials(a.name)}</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{KIND_LABEL[a.type]}</p>
          <p className="truncate font-heading text-base font-semibold leading-tight">{a.name}</p>
          {a.creci && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <BadgeCheck className="size-3.5 text-success" aria-hidden />
              CRECI {a.creci}
            </p>
          )}
        </div>
      </div>

      {complete && (
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          {a.address && (
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{a.address}</span>
            </li>
          )}
          {a.site && (
            <li className="flex items-center gap-2">
              <Globe className="size-4 shrink-0" aria-hidden />
              <a href={a.site.startsWith("http") ? a.site : `https://${a.site}`} target="_blank" rel="noopener noreferrer nofollow" className="truncate hover:text-brand hover:underline">
                {a.site.replace(/^https?:\/\//, "")}
              </a>
            </li>
          )}
          {a.email && (
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" aria-hidden />
              <a href={`mailto:${a.email}`} className="truncate hover:text-brand hover:underline">
                {a.email}
              </a>
            </li>
          )}
        </ul>
      )}

      <div className="grid gap-2">
        {revealed ? (
          <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
            <p className="mb-1 text-xs text-muted-foreground">Telefone{a.phone2 ? "s" : ""}</p>
            <a href={`tel:+55${a.phone.replace(/\D/g, "")}`} className="flex items-center gap-2 font-semibold text-brand hover:underline">
              <Phone className="size-4" aria-hidden />
              {formatPhone(a.phone)}
            </a>
            {a.phone2 && (
              <a href={`tel:+55${a.phone2.replace(/\D/g, "")}`} className="mt-1 flex items-center gap-2 font-semibold text-brand hover:underline">
                <Phone className="size-4" aria-hidden />
                {formatPhone(a.phone2)}
              </a>
            )}
          </div>
        ) : (
          <Button type="button" variant="outline" size="lg" onClick={revealPhone} className="w-full justify-start">
            <Phone data-icon="inline-start" />
            <span className="flex-1 text-left">
              Ver telefone <span className="ml-1 text-muted-foreground tabular-nums">{hidePhone(a.phone)}</span>
            </span>
          </Button>
        )}

        {a.whatsapp && (
          <Button asChild size="lg" className="w-full bg-[#25D366] text-white hover:bg-[#1ebe5b]">
            <a href={linkWhatsApp(a.whatsapp, whatsappText)} target="_blank" rel="noopener noreferrer" onClick={() => void recordClick({ propertyId, advertiserId: a.id, type: "whatsapp" })}>
              <IconWhatsApp data-icon="inline-start" className="size-5" />
              Falar pelo WhatsApp
            </a>
          </Button>
        )}

        {linkHotsite && a.hotsite && (
          <Button asChild variant="ghost" size="sm" className="text-brand">
            <Link href={`/imobiliarias/${a.slug}`}>
              <ExternalLink data-icon="inline-start" />
              Ver todos os imóveis de {a.name.split(" ")[0]}
            </Link>
          </Button>
        )}
      </div>

      {children}
    </div>
  );
}
