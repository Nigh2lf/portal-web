"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendInquiry } from "@/features/inquiry/actions";
import { PREFERENCES, inquirySchema, defaultMessage, type InquiryValues } from "@/features/inquiry/schemas";
import { RECAPTCHA_ACTIONS, useRecaptcha } from "@/features/contact/use-recaptcha";
import { trackLead } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface InquiryFormProps {
  propertyId: string;
  code: string;
  title: string;
  portalName: string;
  onSuccess?: () => void;
  className?: string;
}

export function InquiryForm({ propertyId, code, title, portalName, onSuccess, className }: InquiryFormProps) {
  const [sent, setSent] = useState(false);
  const { getToken } = useRecaptcha();
  const form = useForm<InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      property_id: propertyId,
      name: "",
      email: "",
      phone: "",
      message: defaultMessage(code, title, portalName),
      preferences: ["whatsapp"],
    },
  });
  const { register, handleSubmit, control, setError, formState } = form;
  const { errors, isSubmitting } = formState;

  async function send(values: InquiryValues) {
    const recaptcha_token = await getToken(RECAPTCHA_ACTIONS.inquiry);
    const r = await sendInquiry({ ...values, recaptcha_token });
    if (!r.ok) {
      if (r.errors) {
        for (const [field, msgs] of Object.entries(r.errors)) {
          setError(field as keyof InquiryValues, { message: msgs[0] });
        }
      }
      toast.error(r.message ?? "Não foi possível enviar sua mensagem.");
      return;
    }
    trackLead("contatar");
    toast.success(r.message ?? "Mensagem enviada ao anunciante.");
    setSent(true);
    onSuccess?.();
  }

  if (sent) {
    return (
      <div className={cn("flex flex-col items-center gap-3 rounded-xl bg-brand-soft/60 p-6 text-center", className)}>
        <CircleCheck className="size-10 text-success" aria-hidden />
        <p className="font-heading text-lg font-semibold text-brand">Mensagem enviada!</p>
        <p className="text-sm text-muted-foreground">O anunciante recebeu seu contato e deve responder em breve pelos canais que você escolheu.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setSent(false)}>
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(send)} noValidate className={cn("grid gap-3.5", className)}>
      <input type="hidden" {...register("property_id")} />
      <div className="grid gap-1.5">
        <Label htmlFor={`${propertyId}-nome`}>Nome</Label>
        <Input id={`${propertyId}-nome`} autoComplete="name" placeholder="Seu nome" aria-invalid={!!errors.name} className="h-10" {...register("name")} />
        <FieldError msg={errors.name?.message} />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={`${propertyId}-email`}>E-mail</Label>
          <Input id={`${propertyId}-email`} type="email" autoComplete="email" placeholder="voce@exemplo.com" aria-invalid={!!errors.email} className="h-10" {...register("email")} />
          <FieldError msg={errors.email?.message} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`${propertyId}-telefone`}>Telefone</Label>
          <Input id={`${propertyId}-telefone`} type="tel" inputMode="tel" autoComplete="tel" placeholder="(24) 99999-9999" aria-invalid={!!errors.phone} className="h-10" {...register("phone")} />
          <FieldError msg={errors.phone?.message} />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor={`${propertyId}-mensagem`}>Mensagem</Label>
        <Textarea id={`${propertyId}-mensagem`} rows={4} aria-invalid={!!errors.message} {...register("message")} />
        <FieldError msg={errors.message?.message} />
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium">Como prefere ser contatado?</legend>
        <Controller
          control={control}
          name="preferences"
          render={({ field }) => (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {PREFERENCES.map((p) => {
                const checked = field.value.includes(p.value);
                return (
                  <label key={p.value} className="flex cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(v) => field.onChange(v ? [...field.value, p.value] : field.value.filter((x) => x !== p.value))}
                      aria-invalid={!!errors.preferences}
                    />
                    {p.label}
                  </label>
                );
              })}
            </div>
          )}
        />
        <FieldError msg={errors.preferences?.message} />
      </fieldset>
      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-1 w-full bg-cta text-cta-foreground hover:bg-cta/90">
        {isSubmitting ? <LoaderCircle data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
        {isSubmitting ? "Enviando..." : "Enviar mensagem"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">Seus dados são enviados apenas ao anunciante deste imóvel.</p>
    </form>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p role="alert" className="text-xs text-destructive">
      {msg}
    </p>
  );
}
