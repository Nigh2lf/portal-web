"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { changePasswordAction } from "../actions";
import { passwordSchema, type PasswordFormValues } from "../schemas";
import { Field, a11yField } from "./field";

export function PasswordForm() {
  const [pending, start] = useTransition();
  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: "", new_password: "", confirm: "" },
  });
  const { register, handleSubmit, setError, reset, formState } = form;
  const errors = formState.errors;

  const onSubmit = handleSubmit((values) => {
    start(async () => {
      const r = await changePasswordAction(values);
      if (r.ok) {
        toast.success(r.message ?? "Senha alterada com sucesso.");
        reset();
        return;
      }
      if (r.errors) {
        for (const [field, msgs] of Object.entries(r.errors)) setError(field as keyof PasswordFormValues, { message: msgs[0] });
      }
      toast.error(r.message ?? "Não foi possível alterar a senha.");
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Trocar senha</CardTitle>
          <CardDescription>Use ao menos 6 caracteres. Você continuará conectado após a troca.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field id="senha_atual" label="Senha atual" required error={errors.current_password?.message}>
            <Input type="password" autoComplete="current-password" {...register("current_password")} {...a11yField("senha_atual", errors.current_password?.message)} />
          </Field>
          <Field id="senha_nova" label="Nova senha" required error={errors.new_password?.message}>
            <Input type="password" autoComplete="new-password" {...register("new_password")} {...a11yField("senha_nova", errors.new_password?.message)} />
          </Field>
          <Field id="confirmar" label="Confirmar nova senha" required error={errors.confirm?.message}>
            <Input type="password" autoComplete="new-password" {...register("confirm")} {...a11yField("confirmar", errors.confirm?.message)} />
          </Field>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <KeyRound data-icon="inline-start" />}
              Alterar senha
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
