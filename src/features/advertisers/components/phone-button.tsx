"use client";

import { useState, useTransition } from "react";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPhone, hidePhone } from "@/lib/utils/format";
import { recordAdvertiserClick } from "../actions";

interface Props {
  advertiserId: string;
  phone: string;
  phone2?: string | null;
  className?: string;
}

/** "Ver telefone": revela o número e registra o clique no servidor. */
export function PhoneButton({ advertiserId, phone, phone2, className }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();

  if (revealed) {
    return (
      <div className={className}>
        <a href={`tel:${phone.replace(/\D/g, "")}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
          <Phone className="size-4" aria-hidden />
          {formatPhone(phone)}
        </a>
        {phone2 && (
          <a href={`tel:${phone2.replace(/\D/g, "")}`} className="mt-1 block text-sm text-muted-foreground hover:underline">
            {formatPhone(phone2)}
          </a>
        )}
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      disabled={pending}
      onClick={() => {
        setRevealed(true);
        startTransition(async () => {
          await recordAdvertiserClick(advertiserId, "telefone");
        });
      }}
      aria-label="Ver telefone"
    >
      <Phone data-icon="inline-start" />
      <span className="tabular-nums">{hidePhone(phone)}</span>
      <span className="font-semibold">Ver telefone</span>
    </Button>
  );
}
