"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Advertiser } from "@/lib/api/types";
import { updateProfileAction } from "../actions";
import { profileSchema, type ProfileFormValues } from "../schemas";
import { Field, a11yField } from "./field";
import { maskPhone } from "@/features/contact/lib/masks";

export function ProfileForm({ advertiser }: { advertiser: Advertiser }) {
  const [pending, start] = useTransition();
  const owner = advertiser.type === "proprietario";

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: advertiser.name,
      email: advertiser.email,
      phone: maskPhone(advertiser.phone),
      phone2: maskPhone(advertiser.phone2 ?? ""),
      whatsapp: maskPhone(advertiser.whatsapp ?? ""),
      contact: advertiser.contact ?? "",
      site: advertiser.site ?? "",
      address: advertiser.address ?? "",
      creci: advertiser.creci ?? "",
    },
  });
  const { register, handleSubmit, setError, setValue, formState } = form;
  const errors = formState.errors;

  const onSubmit = handleSubmit((values) => {
    start(async () => {
      const r = await updateProfileAction(values);
      if (r.ok) {
        toast.success(r.message ?? "Cadastro atualizado.");
        form.reset(values);
        return;
      }
      if (r.errors) {
        for (const [field, msgs] of Object.entries(r.errors)) {
          setError(field as keyof ProfileFormValues, { message: msgs[0] });
        }
      }
      toast.error(r.message ?? "Não foi possível salvar o cadastro.");
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Dados de contato</CardTitle>
          <CardDescription>Estas informações aparecem nos seus anúncios para os interessados.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field id="nome" label="Nome para exibição" required error={errors.name?.message} className="sm:col-span-2">
            <Input {...register("name")} {...a11yField("nome", errors.name?.message)} autoComplete="name" maxLength={120} />
          </Field>
          <Field id="email" label="E-mail" required error={errors.email?.message} tip="Usado para login e para receber as ofertas." className="sm:col-span-2">
            <Input type="email" {...register("email")} {...a11yField("email", errors.email?.message)} autoComplete="email" />
          </Field>
          <Field id="telefone" label="Telefone 1" required error={errors.phone?.message}>
            <Input type="tel" inputMode="tel" placeholder="(XX) XXXX-XXXX" {...register("phone", { onChange: (e) => setValue("phone", maskPhone(e.target.value)) })} {...a11yField("telefone", errors.phone?.message)} autoComplete="tel" />
          </Field>
          <Field id="telefone2" label="Telefone 2" error={errors.phone2?.message}>
            <Input type="tel" inputMode="tel" placeholder="(XX) XXXX-XXXX" {...register("phone2", { onChange: (e) => setValue("phone2", maskPhone(e.target.value)) })} {...a11yField("telefone2", errors.phone2?.message)} />
          </Field>
          <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp?.message} tip="Com DDD. Exibe o botão de WhatsApp nos anúncios.">
            <Input type="tel" inputMode="tel" placeholder="(XX) 9XXXX-XXXX" {...register("whatsapp", { onChange: (e) => setValue("whatsapp", maskPhone(e.target.value)) })} {...a11yField("whatsapp", errors.whatsapp?.message)} />
          </Field>
        </CardContent>
      </Card>

      {!owner && (
        <Card>
          <CardHeader>
            <CardTitle>Dados profissionais</CardTitle>
            <CardDescription>Informações da {advertiser.type === "imobiliaria" ? "imobiliária" : "sua atuação como corretor"}.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field id="contato" label="Pessoa de contato" error={errors.contact?.message}>
              <Input {...register("contact")} {...a11yField("contato", errors.contact?.message)} maxLength={120} />
            </Field>
            <Field id="creci" label="CRECI" error={errors.creci?.message}>
              <Input {...register("creci")} {...a11yField("creci", errors.creci?.message)} maxLength={30} />
            </Field>
            <Field id="site" label="Site" error={errors.site?.message} tip="Ex.: www.suaimobiliaria.com.br">
              <Input type="url" inputMode="url" {...register("site")} {...a11yField("site", errors.site?.message)} maxLength={200} />
            </Field>
            <Field id="endereco" label="Endereço" error={errors.address?.message}>
              <Input {...register("address")} {...a11yField("endereco", errors.address?.message)} maxLength={250} autoComplete="street-address" />
            </Field>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">* Campos obrigatórios</p>
        <Button type="submit" disabled={pending || !formState.isDirty}>
          {pending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Save data-icon="inline-start" />}
          Salvar alterações
        </Button>
      </div>
    </form>
  );
}
