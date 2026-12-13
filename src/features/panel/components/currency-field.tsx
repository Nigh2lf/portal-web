"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const withCents = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

function format(v: number | null, decimals: 0 | 2) {
  if (v === null || Number.isNaN(v)) return "";
  return decimals === 0 ? integer.format(v) : withCents.format(v);
}

interface Props extends Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type"> {
  value: number | null;
  onChange: (v: number | null) => void;
  prefix?: string;
  /** Casas decimais aceitas na digitação (2 para R$, 0 para inteiros). */
  decimals?: 0 | 2;
}

/**
 * Entrada numérica com máscara pt-BR (ex.: "R$ 1.250.000,00"). Os dígitos são
 * tratados como centavos (modo caixa eletrônico); o texto exibido é derivado
 * do valor numérico, então o componente é totalmente controlado.
 */
export function CurrencyField({ value, onChange, prefix = "R$", decimals = 2, className, ...props }: Props) {
  const text = format(value, decimals);

  function onType(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 15);
    if (!digits) {
      onChange(null);
      return;
    }
    onChange(decimals === 0 ? Number(digits) : Number(digits) / 100);
  }

  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground" aria-hidden>
          {prefix}
        </span>
      )}
      <Input {...props} type="text" inputMode="numeric" autoComplete="off" value={text} onChange={onType} className={cn("tabular-nums", prefix && "pl-9", className)} />
    </div>
  );
}
