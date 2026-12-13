"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, MailCheck, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/features/contact/components/field";
import { applyErrors, errorMessage } from "@/features/contact/lib/form";
import { recoverPassword } from "../actions";
import { recoverPasswordSchema, type RecoverPasswordForm as Valores } from "../schemas";

export function RecoverPasswordForm() {
  const [sending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Valores>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const r = await recoverPassword(values);
      if (r.ok) setSuccess(r.message ?? "Se o e-mail estiver cadastrado, enviamos as instruções.");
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
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h2 className="text-xl font-semibold">Verifique seu e-mail</h2>
        <p className="max-w-sm text-sm text-muted-foreground">{success}</p>
        <p className="text-xs text-muted-foreground">O link é válido por 1 hora. Não recebeu? Confira a caixa de spam.</p>
        <Button asChild variant="outline" className="mt-2">
          <Link href="/anunciar">
            <ArrowLeft data-icon="inline-start" />
            Voltar ao login
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field label="E-mail cadastrado" htmlFor="rec-email" error={errors.email?.message}>
        <Input id="rec-email" type="email" className="h-11" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={sending}>
        {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
        {sending ? "Enviando..." : "Enviar link de redefinição"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Lembrou a senha?{" "}
        <Link href="/anunciar" className="font-semibold text-brand underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
