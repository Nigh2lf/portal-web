"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/features/contact/components/field";
import { applyErrors, errorMessage } from "@/features/contact/lib/form";
import { resetPassword } from "../actions";
import { resetPasswordSchema, type ResetPasswordForm as Valores } from "../schemas";

export function ResetPasswordForm({ email, hash }: { email: string; hash: string }) {
  const [sending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Valores>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email, hash, password: "", confirm: "" },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const r = await resetPassword(values);
      if (r.ok) setSuccess(r.message ?? "Senha redefinida.");
      else {
        applyErrors(r, setError);
        toast.error(errorMessage(r));
      }
    });
  });

  if (success) {
    return (
      <div className="flex flex-col items-center gap-3 text-center" role="status">
        <span className="flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <h2 className="text-xl font-semibold">Senha redefinida</h2>
        <p className="max-w-sm text-sm text-muted-foreground">{success}</p>
        <Button asChild size="lg" className="mt-2">
          <Link href="/anunciar">Entrar com a nova senha</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" {...register("email")} />
      <input type="hidden" {...register("hash")} />
      {errors.hash?.message && <p className="text-sm text-destructive">{errors.hash.message}</p>}
      <Field label="Nova senha" htmlFor="nova-senha" error={errors.password?.message}>
        <Input id="nova-senha" type="password" className="h-11" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Confirmar nova senha" htmlFor="confirmar-senha" error={errors.confirm?.message}>
        <Input id="confirmar-senha" type="password" className="h-11" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={sending}>
        {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <LockKeyhole data-icon="inline-start" />}
        Salvar nova senha
      </Button>
    </form>
  );
}
