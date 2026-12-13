"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/api/types";
import { Field } from "@/features/contact/components/field";
import { signIn } from "../actions";

interface Props {
  next?: string;
  /** Mostra a dica de credenciais do mock (só em desenvolvimento). */
  mockTip?: boolean;
  className?: string;
}

export function LoginForm({ next, mockTip = false, className }: Props) {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(signIn, undefined);
  const [showPassword, setShowPassword] = useState(false);
  const generalError = state && !state.ok ? state.message : undefined;

  return (
    <form action={action} className={className} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <div className="space-y-4">
        {generalError && (
          <Alert variant="destructive">
            <AlertDescription>{generalError}</AlertDescription>
          </Alert>
        )}
        <Field label="Seu e-mail" htmlFor="login-email" error={state?.errors?.email?.[0]}>
          <Input id="login-email" name="email" type="email" className="h-11" autoComplete="email" required aria-invalid={!!state?.errors?.email} />
        </Field>
        <Field label="Senha" htmlFor="login-senha" error={state?.errors?.password?.[0]}>
          <div className="relative">
            <Input id="login-senha" name="password" type={showPassword ? "text" : "password"} className="h-11 pr-11" autoComplete="current-password" required aria-invalid={!!state?.errors?.password} />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-end">
          <Link href="/recuperar-senha" className="text-sm font-medium text-brand underline-offset-4 hover:underline">
            Esqueci minha senha
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <LogIn data-icon="inline-start" />}
          {pending ? "Entrando..." : "Entrar"}
        </Button>
      </div>
      {mockTip && (
        <p className="mt-4 rounded-lg bg-highlight/15 px-3 py-2 text-xs text-foreground/80">
          <strong>Ambiente de testes:</strong> use o e-mail de qualquer anunciante e a senha <code className="rounded bg-background px-1">123456</code>.
        </p>
      )}
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Não está cadastrado?{" "}
        <Link href="/cadastro" className="font-semibold text-brand underline-offset-4 hover:underline">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}
