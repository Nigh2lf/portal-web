import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  tip?: string;
  className?: string;
  children: React.ReactNode;
}

/** Rótulo + controle + mensagem de erro, padrão dos formulários públicos. */
export function Field({ label, htmlFor, error, required, tip, className, children }: Props) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-foreground/90">
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children}
      {tip && !error && <p className="text-xs text-muted-foreground">{tip}</p>}
      {error && (
        <p className="text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
