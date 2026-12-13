"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Message } from "@/lib/api/types";
import { formatPhone, linkWhatsApp, truncate } from "@/lib/utils/format";
import { PREFERENCE_LABELS, formatDateTime } from "../utils";

const ORIGIN_LABEL: Record<Message["origin"], string> = { imovel: "Anúncio", hotsite: "Hotsite", mobile: "Celular" };

function Contacts({ m, compact }: { m: Message; compact?: boolean }) {
  const phone = m.phone.replace(/\D/g, "");
  return (
    <div className={compact ? "flex flex-wrap gap-1.5" : "flex flex-col gap-1 text-sm"}>
      <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-brand hover:underline">
        <Mail className="size-3.5" aria-hidden /> <span className="truncate">{m.email}</span>
      </a>
      {phone && (
        <span className="inline-flex items-center gap-2">
          <a href={`tel:+55${phone}`} className="inline-flex items-center gap-1.5 hover:underline">
            <Phone className="size-3.5" aria-hidden /> {formatPhone(m.phone)}
          </a>
          <a href={linkWhatsApp(phone, `Olá ${m.name.split(" ")[0]}, recebi seu contato sobre o imóvel ${m.property_code ?? ""}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-success hover:underline" aria-label={`Abrir WhatsApp de ${m.name}`}>
            <MessageCircle className="size-3.5" aria-hidden /> WhatsApp
          </a>
        </span>
      )}
    </div>
  );
}

function Preferences({ m }: { m: Message }) {
  if (m.preferences.length === 0) return <span className="text-xs text-muted-foreground">--</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {m.preferences.map((p) => (
        <Badge key={p} variant="outline" className="h-4.5 text-[10px]">
          {PREFERENCE_LABELS[p]}
        </Badge>
      ))}
    </div>
  );
}

function PropertyRef({ m }: { m: Message }) {
  if (!m.property_code) return <span className="text-muted-foreground">Contato geral</span>;
  return (
    <div className="min-w-0">
      <span className="font-medium">{m.property_code}</span>
      {m.property_title && (
        <p className="truncate text-xs text-muted-foreground" title={m.property_title}>
          {m.property_title}
        </p>
      )}
    </div>
  );
}

export function OffersTable({ messages, slugs }: { messages: Message[]; slugs: Record<string, string> }) {
  const [isOpen, setIsOpen] = useState<Message | null>(null);

  const propertyLink = (m: Message) => (m.property_id && slugs[m.property_id] ? `/imovel/${slugs[m.property_id]}` : null);

  return (
    <>
      <div className="card-elevated hidden overflow-hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead>Data</TableHead>
              <TableHead>Imóvel</TableHead>
              <TableHead>Interessado</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Prefere</TableHead>
              <TableHead>Mensagem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((m) => {
              const href = propertyLink(m);
              return (
                <TableRow key={m.id}>
                  <TableCell className="text-muted-foreground tabular-nums">
                    <time dateTime={m.created_at}>{formatDateTime(m.created_at)}</time>
                  </TableCell>
                  <TableCell className="max-w-56">
                    {href ? (
                      <Link href={href} target="_blank" rel="noopener" className="block hover:text-brand">
                        <PropertyRef m={m} />
                      </Link>
                    ) : (
                      <PropertyRef m={m} />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="max-w-60">
                    <Contacts m={m} />
                  </TableCell>
                  <TableCell>
                    <Preferences m={m} />
                  </TableCell>
                  <TableCell className="max-w-xs whitespace-normal">
                    <p className="text-sm text-foreground/80">{truncate(m.message, 90)}</p>
                    <Button variant="link" size="xs" className="h-auto px-0" onClick={() => setIsOpen(m)}>
                      Ver detalhes
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {messages.map((m) => {
          const href = propertyLink(m);
          return (
            <li key={m.id} className="card-elevated flex flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium">{m.name}</p>
                  <time dateTime={m.created_at} className="text-xs text-muted-foreground tabular-nums">
                    {formatDateTime(m.created_at)}
                  </time>
                </div>
                <Badge variant="secondary">{ORIGIN_LABEL[m.origin]}</Badge>
              </div>
              {href ? (
                <Link href={href} target="_blank" rel="noopener" className="text-sm hover:text-brand">
                  <PropertyRef m={m} />
                </Link>
              ) : (
                <div className="text-sm">
                  <PropertyRef m={m} />
                </div>
              )}
              <p className="text-sm text-foreground/80">{truncate(m.message, 160)}</p>
              <Contacts m={m} compact />
              <div className="flex items-center justify-between gap-2 pt-1">
                <Preferences m={m} />
                <Button variant="outline" size="sm" onClick={() => setIsOpen(m)}>
                  Detalhes
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={isOpen !== null} onOpenChange={(o) => !o && setIsOpen(null)}>
        <DialogContent className="sm:max-w-lg">
          {isOpen && (
            <>
              <DialogHeader>
                <DialogTitle>Mensagem de {isOpen.name}</DialogTitle>
                <DialogDescription>
                  Recebida em {formatDateTime(isOpen.created_at)} via {ORIGIN_LABEL[isOpen.origin].toLowerCase()}
                  {isOpen.property_code && (
                    <>
                      {" "}
                      sobre o imóvel <strong>{isOpen.property_code}</strong>
                    </>
                  )}
                  .
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 text-sm">
                {isOpen.property_title && (
                  <div>
                    <p className="text-xs text-muted-foreground">Imóvel</p>
                    {propertyLink(isOpen) ? (
                      <Link href={propertyLink(isOpen)!} target="_blank" rel="noopener" className="font-medium text-brand hover:underline">
                        {isOpen.property_title}
                      </Link>
                    ) : (
                      <p className="font-medium">{isOpen.property_title}</p>
                    )}
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground">Contato</p>
                  <Contacts m={isOpen} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">Prefere ser contatado por</p>
                  <Preferences m={isOpen} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Mensagem</p>
                  <p className="mt-1 rounded-lg bg-muted/60 p-3 leading-relaxed whitespace-pre-line">{isOpen.message}</p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
