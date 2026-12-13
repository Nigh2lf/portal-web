"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sendContact } from "../actions";
import { applyErrors, errorMessage } from "../lib/form";
import { maskPhone } from "../lib/masks";
import { CONTACT_SUBJECTS, contactSchema, type ContactForm as Valores } from "../schemas";
import { trackLead } from "@/lib/analytics";
import { RECAPTCHA_ACTIONS, useRecaptcha } from "../use-recaptcha";
import { Field } from "./field";

const initials: Valores = { name: "", email: "", phone: "", subject: "", message: "" };

export function ContactForm({ initialSubject }: { initialSubject?: string }) {
  const [sending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const { active: recaptchaEnabled, getToken } = useRecaptcha();
  const { register, control, handleSubmit, setError, setValue, reset, formState: { errors } } = useForm<Valores>({
    resolver: zodResolver(contactSchema),
    defaultValues: { ...initials, subject: initialSubject ?? "" },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const recaptcha_token = await getToken(RECAPTCHA_ACTIONS.contact);
      const r = await sendContact({ ...values, recaptcha_token });
      if (r.ok) {
        trackLead("contato");
        setSuccess(r.message ?? "Mensagem enviada.");
        toast.success(r.message ?? "Mensagem enviada.");
        reset(initials);
      } else {
        applyErrors(r, setError);
        toast.error(errorMessage(r, "Revise os campos destacados."));
      }
    });
  });

  if (success) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-success/30 bg-success/5 p-8 text-center" role="status">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <h3 className="text-lg font-semibold">Mensagem enviada!</h3>
        <p className="max-w-md text-sm text-muted-foreground">{success}</p>
        <Button type="button" variant="outline" onClick={() => setSuccess(null)}>
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" htmlFor="ctt-nome" required error={errors.name?.message} className="sm:col-span-2">
          <Input id="ctt-nome" className="h-10" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="E-mail" htmlFor="ctt-email" required error={errors.email?.message}>
          <Input id="ctt-email" type="email" className="h-10" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label="Telefone / WhatsApp" htmlFor="ctt-telefone" required error={errors.phone?.message}>
          <Input
            id="ctt-telefone"
            type="tel"
            inputMode="tel"
            className="h-10"
            autoComplete="tel"
            placeholder="(24) 99999-9999"
            aria-invalid={!!errors.phone}
            {...register("phone", { onChange: (e) => setValue("phone", maskPhone(e.target.value)) })}
          />
        </Field>
        <Field label="Assunto" htmlFor="ctt-assunto" required error={errors.subject?.message} className="sm:col-span-2">
          <Controller
            control={control}
            name="subject"
            render={({ field }) => (
              <Select value={field.value || undefined} onValueChange={field.onChange}>
                <SelectTrigger id="ctt-assunto" className="h-10 w-full" aria-invalid={!!errors.subject}>
                  <SelectValue placeholder="Selecione o assunto" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {CONTACT_SUBJECTS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Mensagem" htmlFor="ctt-mensagem" required error={errors.message?.message} className="sm:col-span-2">
          <Textarea id="ctt-mensagem" rows={6} className="min-h-32" aria-invalid={!!errors.message} {...register("message")} />
        </Field>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {recaptchaEnabled ? "Protegido por reCAPTCHA. Aplicam-se a Política de Privacidade e os Termos do Google." : "Respondemos em horário comercial, normalmente em até 1 dia útil."}
        </p>
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
          {sending ? "Enviando..." : "Enviar mensagem"}
        </Button>
      </div>
    </form>
  );
}
