"use client";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
  id: string;
  label: string;
  error?: string;
  tip?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Rótulo + controle + mensagem de erro/dica, no padrão dos formulários do painel. */
export function Field({ id, label, error, tip, required, className, children }: Props) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-erro`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : tip ? (
        <p id={`${id}-dica`} className="text-xs text-muted-foreground">
          {tip}
        </p>
      ) : null}
    </div>
  );
}

/** Props de acessibilidade do controle a partir do estado do campo. */
export function a11yField(id: string, error?: string, tip?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-erro` : tip ? `${id}-dica` : undefined,
  } as const;
}
