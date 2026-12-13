"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Neighborhood, City, Property, PropertyType, Amenity, PlanUsage } from "@/lib/api/types";
import { AD_TYPES } from "@/lib/ad-type";
import { cn } from "@/lib/utils";
import { updatePropertyAction, createPropertyAction, listPanelNeighborhoods } from "../actions";
import { DESCRIPTION_MAX, PROPERTY_INITIAL_VALUES, propertyToForm, propertySchema, type PropertyFormValues } from "../schemas";
import { Field, a11yField } from "./field";
import { CurrencyField } from "./currency-field";
import { Stepper } from "./stepper";

interface Props {
  property?: Property;
  types: PropertyType[];
  cities: City[];
  initialNeighborhoods: Neighborhood[];
  amenities: Amenity[];
  usage: PlanUsage;
}

export function PropertyForm({ property, types, cities, initialNeighborhoods, amenities, usage }: Props) {
  const [pending, start] = useTransition();
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>(initialNeighborhoods);
  const [loadingNeighborhoods, setLoadingNeighborhoods] = useState(false);
  const edit = Boolean(property);

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: property ? propertyToForm(property, amenities) : PROPERTY_INITIAL_VALUES,
  });
  const { register, control, handleSubmit, setError, setValue, formState } = form;
  const errors = formState.errors;

  const cityId = useWatch({ control, name: "city_id" });
  const insideCondo = useWatch({ control, name: "in_condo" });
  const description = useWatch({ control, name: "description" });
  const active = useWatch({ control, name: "active" });

  // Cota de destaque: ao editar um imóvel já destacado, ele não conta contra si mesmo.
  const alreadyFeatured = !!property && property.ad_type !== "normal";
  const featuredTaken = usage.featured_used - (alreadyFeatured && property.active ? 1 : 0);
  const featuredBlocked = !alreadyFeatured && featuredTaken >= usage.plan.featured;
  const propertiesTaken = usage.properties_used - (property?.active ? 1 : 0);
  const activeBlocked = !property?.active && propertiesTaken >= usage.plan.properties;

  // Bairros dependentes da cidade: carregados ao trocar a cidade (evento), com
  // contador para descartar respostas atrasadas de uma seleção anterior.
  const neighborhoodsRequest = useRef(0);
  function onChangeCity(newCity: string, onChange: (v: string) => void) {
    onChange(newCity);
    setValue("neighborhood_id", "", { shouldDirty: true });
    setNeighborhoods([]);
    if (!newCity) return;
    const id = ++neighborhoodsRequest.current;
    setLoadingNeighborhoods(true);
    listPanelNeighborhoods(newCity)
      .then((list) => {
        if (id === neighborhoodsRequest.current) setNeighborhoods(list);
      })
      .catch(() => {
        if (id === neighborhoodsRequest.current) toast.error("Não foi possível carregar os bairros.");
      })
      .finally(() => {
        if (id === neighborhoodsRequest.current) setLoadingNeighborhoods(false);
      });
  }

  const propertyAmenities = amenities.filter((i) => i.scope === "imovel");
  const condoAmenity = amenities.filter((i) => i.scope === "condominio");

  const onSubmit = handleSubmit((values) => {
    start(async () => {
      const r = property ? await updatePropertyAction(property.id, values) : await createPropertyAction(values);
      // createPropertyAction redireciona em caso de sucesso; só chega aqui com erro.
      if (r?.ok) {
        toast.success(r.message ?? "Imóvel salvo.");
        form.reset(values);
        return;
      }
      if (r?.errors) {
        for (const [field, msgs] of Object.entries(r.errors)) setError(field as keyof PropertyFormValues, { message: msgs[0] });
      }
      toast.error(r?.message ?? "Não foi possível salvar o imóvel.");
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      {/* Identificação */}
      <Card>
        <CardHeader>
          <CardTitle>Identificação</CardTitle>
          <CardDescription>O código é o seu identificador interno e aparece no anúncio.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field id="codigo" label="Código do imóvel" required error={errors.code?.message} tip="Até 12 caracteres. Ex.: AP-1020">
            <Input {...register("code")} {...a11yField("codigo", errors.code?.message)} maxLength={12} className="uppercase" autoComplete="off" />
          </Field>

          <div className="flex flex-col gap-4 sm:pt-6">
            <Controller
              control={control}
              name="active"
              render={({ field }) => (
                <div className="flex items-start gap-3">
                  <Switch id="ativo" checked={field.value} onCheckedChange={field.onChange} disabled={activeBlocked && !field.value} aria-describedby="ativo-dica" />
                  <div className="grid gap-0.5">
                    <Label htmlFor="ativo">Anúncio ativo</Label>
                    <p id="ativo-dica" className="text-xs text-muted-foreground">
                      {activeBlocked && !field.value ? `Limite de ${usage.plan.properties} imóveis ativos do plano atingido.` : "Inativo fica salvo, mas não aparece no site."}
                    </p>
                    {errors.active?.message && (
                      <p role="alert" className="text-xs text-destructive">
                        {errors.active.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            />
            <Controller
              control={control}
              name="ad_type"
              render={({ field }) => {
                const noQuota = !active || featuredBlocked;
                return (
                  <div className="grid gap-1.5">
                    <Label htmlFor="tipo_anuncio">Tipo do anúncio</Label>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="tipo_anuncio" className="w-full sm:max-w-xs" aria-describedby="tipo-anuncio-dica" aria-invalid={!!errors.ad_type}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AD_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value} disabled={t.value !== "normal" && noQuota}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p id="tipo-anuncio-dica" className="text-xs text-muted-foreground">
                      {!active
                        ? "Só imóveis ativos podem ser destacados."
                        : featuredBlocked
                          ? `Seu plano permite ${usage.plan.featured} ${usage.plan.featured === 1 ? "destaque" : "destaques"}; todos em uso.`
                          : `Destaque e superdestaque aparecem na página inicial e antes dos demais na busca. ${Math.max(0, usage.plan.featured - featuredTaken)} de ${usage.plan.featured} disponíveis.`}
                    </p>
                    {errors.ad_type?.message && (
                      <p role="alert" className="text-xs text-destructive">
                        {errors.ad_type.message}
                      </p>
                    )}
                  </div>
                );
              }}
            />
            <Controller
              control={control}
              name="in_condo"
              render={({ field }) => (
                <div className="flex items-start gap-3">
                  <Switch id="dentro_condominio" checked={field.value} onCheckedChange={field.onChange} />
                  <div className="grid gap-0.5">
                    <Label htmlFor="dentro_condominio">Dentro de condomínio</Label>
                    <p className="text-xs text-muted-foreground">Habilita a infraestrutura do condomínio e a taxa condominial.</p>
                  </div>
                </div>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* Localização */}
      <Card>
        <CardHeader>
          <CardTitle>Localização e tipo</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <Controller
            control={control}
            name="type_id"
            render={({ field }) => (
              <Field id="tipo_id" label="Tipo do imóvel" required error={errors.type_id?.message}>
                <Select value={field.value || undefined} onValueChange={field.onChange}>
                  <SelectTrigger id="tipo_id" className="w-full" aria-invalid={errors.type_id ? true : undefined}>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {types.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            control={control}
            name="city_id"
            render={({ field }) => (
              <Field id="cidade_id" label="Cidade" required error={errors.city_id?.message}>
                <Select value={field.value || undefined} onValueChange={(v) => onChangeCity(v, field.onChange)}>
                  <SelectTrigger id="cidade_id" className="w-full" aria-invalid={errors.city_id ? true : undefined}>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} - {c.uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            control={control}
            name="neighborhood_id"
            render={({ field }) => (
              <Field id="bairro_id" label="Bairro" required error={errors.neighborhood_id?.message} tip={!cityId ? "Escolha a cidade primeiro." : undefined}>
                <Select value={field.value || undefined} onValueChange={field.onChange} disabled={!cityId || loadingNeighborhoods}>
                  <SelectTrigger id="bairro_id" className="w-full" aria-invalid={errors.neighborhood_id ? true : undefined}>
                    {loadingNeighborhoods ? (
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" /> Carregando…
                      </span>
                    ) : (
                      <SelectValue placeholder="Selecione" />
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    {neighborhoods.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                    {neighborhoods.length === 0 && <div className="px-2 py-1.5 text-xs text-muted-foreground">Nenhum bairro disponível.</div>}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
        </CardContent>
      </Card>

      {/* Características */}
      <Card>
        <CardHeader>
          <CardTitle>Características</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["bedrooms", "Quartos"],
              ["suites", "Suítes"],
              ["bathrooms", "Banheiros"],
              ["parking_spaces", "Vagas na garagem"],
            ] as const
          ).map(([name, label]) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <Field id={name} label={label} error={errors[name]?.message}>
                  <Stepper label={label} value={field.value} onChange={field.onChange} max={name === "parking_spaces" ? 100 : 50} {...a11yField(name, errors[name]?.message)} />
                </Field>
              )}
            />
          ))}
          <Controller
            control={control}
            name="built_area"
            render={({ field }) => (
              <Field id="area_construida" label="Área construída (m²)" error={errors.built_area?.message} className="lg:col-span-2">
                <CurrencyField prefix="m²" decimals={0} value={field.value} onChange={field.onChange} {...a11yField("area_construida", errors.built_area?.message)} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="area_total"
            render={({ field }) => (
              <Field id="area_total" label="Área total (m²)" error={errors.area_total?.message} className="lg:col-span-2">
                <CurrencyField prefix="m²" decimals={0} value={field.value} onChange={field.onChange} {...a11yField("area_total", errors.area_total?.message)} />
              </Field>
            )}
          />
        </CardContent>
      </Card>

      {/* Valores */}
      <Card>
        <CardHeader>
          <CardTitle>Valores</CardTitle>
          <CardDescription>Preencha ao menos uma forma de negociação. Deixe em branco o que não se aplica.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <Controller
              control={control}
              name="sale_price"
              render={({ field }) => (
                <Field id="preco_venda" label="Preço para venda" error={errors.sale_price?.message}>
                  <CurrencyField value={field.value} onChange={field.onChange} placeholder="0,00" {...a11yField("preco_venda", errors.sale_price?.message)} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name="rent_price"
              render={({ field }) => (
                <Field id="preco_locacao" label="Preço para alugar (mensal)" error={errors.rent_price?.message}>
                  <CurrencyField value={field.value} onChange={field.onChange} placeholder="0,00" {...a11yField("preco_locacao", errors.rent_price?.message)} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name="seasonal_price"
              render={({ field }) => (
                <Field id="preco_temporada" label="Preço por temporada (diária)" error={errors.seasonal_price?.message}>
                  <CurrencyField value={field.value} onChange={field.onChange} placeholder="0,00" {...a11yField("preco_temporada", errors.seasonal_price?.message)} />
                </Field>
              )}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset className="grid gap-1.5">
              <legend className="mb-1.5 text-sm font-medium">IPTU (opcional)</legend>
              <div className="flex gap-2">
                <Controller control={control} name="iptu_value" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} placeholder="0,00" aria-label="Valor do IPTU" className="flex-1" />} />
                <Controller
                  control={control}
                  name="iptu_period"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger aria-label="Periodicidade do IPTU" className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="anual">Anual</SelectItem>
                        <SelectItem value="mensal">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {errors.iptu_value?.message && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.iptu_value.message}
                </p>
              )}
            </fieldset>

            <fieldset className={cn("grid gap-1.5", !insideCondo && "opacity-60")} disabled={!insideCondo}>
              <legend className="mb-1.5 text-sm font-medium">Condomínio (opcional)</legend>
              <div className="flex gap-2">
                <Controller control={control} name="condo_value" render={({ field }) => <CurrencyField value={field.value} onChange={field.onChange} placeholder="0,00" aria-label="Valor do condomínio" className="flex-1" disabled={!insideCondo} />} />
                <Controller
                  control={control}
                  name="condo_period"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange} disabled={!insideCondo}>
                      <SelectTrigger aria-label="Periodicidade do condomínio" className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mensal">Mensal</SelectItem>
                        <SelectItem value="anual">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {!insideCondo && <p className="text-xs text-muted-foreground">Marque “Dentro de condomínio” para informar.</p>}
            </fieldset>
          </div>
        </CardContent>
      </Card>

      {/* Descrição */}
      <Card>
        <CardHeader>
          <CardTitle>Descrição</CardTitle>
          <CardDescription>Conte o que torna o imóvel especial: localização, acabamento, vista, proximidades.</CardDescription>
        </CardHeader>
        <CardContent>
          <Field id="descricao" label="Descrição do anúncio" required error={errors.description?.message}>
            <Textarea {...register("description")} {...a11yField("descricao", errors.description?.message)} rows={7} maxLength={DESCRIPTION_MAX} className="min-h-40" />
            <p className="text-right text-xs text-muted-foreground tabular-nums" aria-live="polite">
              {description?.length ?? 0}/{DESCRIPTION_MAX}
            </p>
          </Field>
        </CardContent>
      </Card>

      {/* Infraestrutura */}
      <Card>
        <CardHeader>
          <CardTitle>Infraestrutura</CardTitle>
          <CardDescription>Marque os itens que o imóvel e o condomínio oferecem.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Controller
            control={control}
            name="amenities"
            render={({ field }) => (
              <fieldset>
                <legend className="mb-3 text-sm font-medium">Do imóvel</legend>
                <CheckboxGrid prefix="infra" items={propertyAmenities} selected={field.value} onChange={field.onChange} />
              </fieldset>
            )}
          />
          <Controller
            control={control}
            name="condo_amenities"
            render={({ field }) => (
              <fieldset disabled={!insideCondo} className={cn(!insideCondo && "opacity-60")}>
                <legend className="mb-1 text-sm font-medium">Do condomínio</legend>
                {!insideCondo && (
                  <p className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Info className="size-3.5" aria-hidden /> Disponível apenas para imóveis dentro de condomínio.
                  </p>
                )}
                <CheckboxGrid prefix="cond" items={condoAmenity} selected={field.value} onChange={field.onChange} disabled={!insideCondo} />
              </fieldset>
            )}
          />
        </CardContent>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t bg-background/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-xl lg:border lg:px-4">
        <p className="hidden text-xs text-muted-foreground sm:block">* Campos obrigatórios</p>
        <div className="ml-auto flex gap-2">
          <Button asChild variant="outline" type="button">
            <Link href={edit ? `/painel/imoveis/${property!.id}/fotos` : "/painel/imoveis"}>{edit ? "Gerenciar fotos" : "Cancelar"}</Link>
          </Button>
          <Button type="submit" disabled={pending} className="min-w-40">
            {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Save data-icon="inline-start" />}
            {edit ? "Salvar alterações" : "Salvar e adicionar fotos"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function CheckboxGrid({ prefix, items, selected, onChange, disabled }: { prefix: string; items: Amenity[]; selected: string[]; onChange: (v: string[]) => void; disabled?: boolean }) {
  if (items.length === 0) return <p className="text-sm text-muted-foreground">Nenhum item cadastrado.</p>;
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const id = `${prefix}-${item.id}`;
        const checked = selected.includes(item.id);
        return (
          <li key={item.id} className="flex items-center gap-2.5">
            <Checkbox
              id={id}
              checked={checked}
              disabled={disabled}
              onCheckedChange={(c) => onChange(c === true ? [...selected, item.id] : selected.filter((x) => x !== item.id))}
            />
            <Label htmlFor={id} className="cursor-pointer font-normal">
              {item.name}
            </Label>
          </li>
        );
      })}
    </ul>
  );
}
