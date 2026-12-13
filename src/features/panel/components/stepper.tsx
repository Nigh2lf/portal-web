"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  id: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Contador inteiro com botões −/+ (quartos, vagas etc.). */
export function Stepper({ id, value, onChange, min = 0, max = 99, label, ...a11y }: Props) {
  const limit = (n: number) => Math.min(max, Math.max(min, Math.round(Number.isFinite(n) ? n : min)));
  return (
    <div className="flex items-center" role="group" aria-label={label}>
      <Button type="button" variant="outline" size="icon-sm" className="h-8 rounded-r-none" onClick={() => onChange(limit(value - 1))} disabled={value <= min} aria-label={`Diminuir ${label}`}>
        <Minus />
      </Button>
      <Input
        {...a11y}
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(limit(e.target.valueAsNumber))}
        className="h-8 w-16 rounded-none border-x-0 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button type="button" variant="outline" size="icon-sm" className="h-8 rounded-l-none" onClick={() => onChange(limit(value + 1))} disabled={value >= max} aria-label={`Aumentar ${label}`}>
        <Plus />
      </Button>
    </div>
  );
}
