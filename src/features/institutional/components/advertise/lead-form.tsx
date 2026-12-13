"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/features/contact/components/field";
import { applyErrors, errorMessage } from "@/features/contact/lib/form";
import { maskPhone } from "@/features/contact/lib/masks";
import { RECAPTCHA_ACTIONS, useRecaptcha } from "@/features/contact/use-recaptcha";
import { trackLead } from "@/lib/analytics";
import { sendLeadSite } from "../../actions";
import { leadSiteSchema, type LeadSiteForm as Valores } from "../../schemas";

const initials: Valores = { name: "", email: "", phone: "", agency: "", message: "" };

export function LeadForm() {
  const [sending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const { getToken } = useRecaptcha();
  const { register, handleSubmit, setError, setValue, reset, formState: { errors } } = useForm<Valores>({
    resolver: zodResolver(leadSiteSchema),
    defaultValues: initials,
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const recaptcha_token = await getToken(RECAPTCHA_ACTIONS.advertiserLead);
      const r = await sendLeadSite({ ...values, recaptcha_token });
      if (r.ok) {
        trackLead("anunciar");
        setSuccess(r.message ?? "Recebemos seu interesse.");
        reset(initials);
      } else {
        applyErrors(r, setError);
        toast.error(errorMessage(r, "Revise os campos destacados."));
      }
    });
  });

  if (success) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <h3 className="text-lg font-semibold">Obrigado!</h3>
        <p className="max-w-sm text-sm text-muted-foreground">{success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Nome" htmlFor="lead-nome" required error={errors.name?.message}>
        <Input id="lead-nome" className="h-10" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
      </Field>
      <Field label="Imobiliária" htmlFor="lead-imob" required error={errors.agency?.message}>
        <Input id="lead-imob" className="h-10" autoComplete="organization" placeholder="Nome da empresa ou 'autônomo'" aria-invalid={!!errors.agency} {...register("agency")} />
      </Field>
      <Field label="E-mail" htmlFor="lead-email" required error={errors.email?.message}>
        <Input id="lead-email" type="email" className="h-10" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Telefone / WhatsApp" htmlFor="lead-tel" required error={errors.phone?.message}>
        <Input id="lead-tel" type="tel" inputMode="tel" className="h-10" placeholder="(24) 99999-9999" aria-invalid={!!errors.phone} {...register("phone", { onChange: (e) => setValue("phone", maskPhone(e.target.value)) })} />
      </Field>
      <Field label="Mensagem" htmlFor="lead-msg" error={errors.message?.message} className="sm:col-span-2">
        <Textarea id="lead-msg" rows={3} className="min-h-20" placeholder="Quantos imóveis você tem? Usa algum CRM?" {...register("message")} />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="w-full bg-cta text-cta-foreground hover:bg-cta/90" disabled={sending}>
          {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
          {sending ? "Enviando..." : "Quero saber mais"}
        </Button>
      </div>
    </form>
  );
}
