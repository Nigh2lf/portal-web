"use client";

import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Neighborhood, City, PropertyType } from "@/lib/api/types";
import { Field } from "@/features/contact/components/field";
import { applyErrors, errorMessage } from "@/features/contact/lib/form";
import { maskCurrency, maskPhone } from "@/features/contact/lib/masks";
import { RECAPTCHA_ACTIONS, useRecaptcha } from "@/features/contact/use-recaptcha";
import { trackLead } from "@/lib/analytics";
import { sendPropertyRequest, listPropertyRequestNeighborhoods } from "../actions";
import { CONDO_OPTIONS, PROPERTY_REQUEST_GOALS, PROPERTY_REQUEST_RESOURCES, propertyRequestSchema, propertyRequestInitialValues, type PropertyRequestForm as Valores } from "../schemas";

interface Props {
  types: PropertyType[];
  cities: City[];
  /** Bairros já carregados quando o portal tem uma única cidade. */
  initialNeighborhoods?: Neighborhood[];
  partner?: boolean;
  /** Texto do botão. */
  label?: string;
  className?: string;
}

const NONE = "__nenhum__";

export function PropertyRequestForm({ types, cities, initialNeighborhoods = [], partner: partner = false, label = "Enviar pedido", className }: Props) {
  const singleCity = cities.length === 1 ? cities[0]!.id : "";
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>(initialNeighborhoods);
  const [loadingNeighborhoods, startNeighborhoods] = useTransition();
  const [sending, startSending] = useTransition();
  const [success, setSuccess] = useState<string | null>(null);
  const { getToken } = useRecaptcha();

  const form = useForm<Valores>({
    resolver: zodResolver(propertyRequestSchema),
    defaultValues: { ...propertyRequestInitialValues, city_id: singleCity },
  });
  const { register, control, handleSubmit, setError, setValue, reset, formState: { errors } } = form;
  const cityId = useWatch({ control, name: "city_id" });

  function loadNeighborhoods(newCity: string) {
    if (!newCity) {
      setNeighborhoods([]);
      return;
    }
    if (newCity === singleCity && initialNeighborhoods.length) {
      setNeighborhoods(initialNeighborhoods);
      return;
    }
    startNeighborhoods(async () => {
      const list = await listPropertyRequestNeighborhoods(newCity);
      setNeighborhoods(list);
    });
  }

  const onSubmit = handleSubmit((values) => {
    startSending(async () => {
      const recaptcha_token = await getToken(RECAPTCHA_ACTIONS.propertyRequest);
      const r = await sendPropertyRequest({ ...values, recaptcha_token }, partner);
      if (r.ok) {
        trackLead("encomenda");
        setSuccess(r.message ?? "Encomenda enviada com sucesso.");
        toast.success(r.message ?? "Encomenda enviada.");
        reset({ ...propertyRequestInitialValues, city_id: singleCity });
        setNeighborhoods(initialNeighborhoods);
      } else {
        applyErrors(r, setError);
        toast.error(errorMessage(r, "Revise os campos destacados."));
      }
    });
  });

  if (success) {
    return (
      <div className={`flex flex-col items-center gap-3 rounded-xl border border-success/30 bg-success/5 p-8 text-center ${className ?? ""}`} role="status">
        <CheckCircle2 className="size-10 text-success" aria-hidden />
        <h3 className="text-lg font-semibold">Pedido enviado!</h3>
        <p className="max-w-md text-sm text-muted-foreground">{success}</p>
        <Button type="button" variant="outline" onClick={() => setSuccess(null)}>
          Fazer outra encomenda
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={`space-y-6 ${className ?? ""}`}>
      <fieldset className="space-y-4">
        <legend className="mb-1 text-sm font-semibold text-brand">Seus dados</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome" htmlFor="enc-nome" required error={errors.name?.message} className="sm:col-span-2">
            <Input id="enc-nome" className="h-10" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field label="E-mail" htmlFor="enc-email" required error={errors.email?.message}>
            <Input id="enc-email" type="email" className="h-10" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field label="Telefone / WhatsApp" htmlFor="enc-telefone" required error={errors.phone?.message}>
            <Input
              id="enc-telefone"
              type="tel"
              inputMode="tel"
              className="h-10"
              autoComplete="tel"
              placeholder="(24) 99999-9999"
              aria-invalid={!!errors.phone}
              {...register("phone", { onChange: (e) => setValue("phone", maskPhone(e.target.value)) })}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-1 text-sm font-semibold text-brand">O que você procura</legend>
        <Field label="Objetivo" required error={errors.goal?.message}>
          <Controller
            control={control}
            name="goal"
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-3 gap-2">
                {PROPERTY_REQUEST_GOALS.map((o) => (
                  <label
                    key={o.value}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors has-data-checked:border-brand has-data-checked:bg-brand-soft has-data-checked:text-brand hover:bg-muted"
                  >
                    <RadioGroupItem value={o.value} className="sr-only" />
                    {o.label}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipo de imóvel" htmlFor="enc-tipo" error={errors.type_id?.message}>
            <Controller
              control={control}
              name="type_id"
              render={({ field }) => (
                <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? "" : v)}>
                  <SelectTrigger id="enc-tipo" className="h-10 w-full">
                    <SelectValue placeholder="Qualquer tipo" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value={NONE}>Qualquer tipo</SelectItem>
                    {types.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field label="Cidade" htmlFor="enc-cidade" error={errors.city_id?.message}>
            <Controller
              control={control}
              name="city_id"
              render={({ field }) => (
                <Select
                  value={field.value || NONE}
                  onValueChange={(v) => {
                    const nextValue = v === NONE ? "" : v;
                    field.onChange(nextValue);
                    setValue("neighborhood_id", "");
                    loadNeighborhoods(nextValue);
                  }}
                  disabled={cities.length === 1}
                >
                  <SelectTrigger id="enc-cidade" className="h-10 w-full">
                    <SelectValue placeholder="Qualquer cidade" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {cities.length !== 1 && <SelectItem value={NONE}>Qualquer cidade</SelectItem>}
                    {cities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} - {c.uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field label="Bairro" htmlFor="enc-bairro" error={errors.neighborhood_id?.message} tip={!cityId ? "Escolha a cidade para listar os bairros." : undefined}>
            <Controller
              control={control}
              name="neighborhood_id"
              render={({ field }) => (
                <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? "" : v)} disabled={!cityId || loadingNeighborhoods}>
                  <SelectTrigger id="enc-bairro" className="h-10 w-full">
                    {loadingNeighborhoods ? (
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" aria-hidden /> Carregando...
                      </span>
                    ) : (
                      <SelectValue placeholder="Qualquer bairro" />
                    )}
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value={NONE}>Qualquer bairro</SelectItem>
                    {neighborhoods.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field label="Condomínio" htmlFor="enc-condominio" error={errors.condo?.message}>
            <Controller
              control={control}
              name="condo"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="enc-condominio" className="h-10 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {CONDO_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <Field label="Valor mínimo (R$)" htmlFor="enc-valor-min" error={errors.min_value?.message}>
            <Input id="enc-valor-min" inputMode="numeric" className="h-10" placeholder="Ex.: 300.000" {...register("min_value", { onChange: (e) => setValue("min_value", maskCurrency(e.target.value)) })} />
          </Field>
          <Field label="Valor máximo (R$)" htmlFor="enc-valor-max" error={errors.max_value?.message}>
            <Input id="enc-valor-max" inputMode="numeric" className="h-10" placeholder="Ex.: 800.000" aria-invalid={!!errors.max_value} {...register("max_value", { onChange: (e) => setValue("max_value", maskCurrency(e.target.value)) })} />
          </Field>
          <Field label="Recurso para pagamento" htmlFor="enc-recurso" error={errors.resource?.message} className="sm:col-span-2">
            <Controller
              control={control}
              name="resource"
              render={({ field }) => (
                <Select value={field.value || NONE} onValueChange={(v) => field.onChange(v === NONE ? "" : v)}>
                  <SelectTrigger id="enc-recurso" className="h-10 w-full">
                    <SelectValue placeholder="Não informar" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value={NONE}>Não informar</SelectItem>
                    {PROPERTY_REQUEST_RESOURCES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
        </div>

        <Field label="Observações" htmlFor="enc-mensagem" error={errors.message?.message} tip="Quartos, vagas, área, vista, prazo... quanto mais detalhes, melhor.">
          <Textarea id="enc-mensagem" rows={4} className="min-h-24" {...register("message")} />
        </Field>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {partner ? "Seu pedido será enviado às imobiliárias parceiras que recebem encomendas." : "Seu pedido será analisado pela equipe do portal."}
        </p>
        <Button type="submit" size="lg" disabled={sending} className="bg-cta text-cta-foreground hover:bg-cta/90">
          {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Send data-icon="inline-start" />}
          {sending ? "Enviando..." : label}
        </Button>
      </div>
    </form>
  );
}
