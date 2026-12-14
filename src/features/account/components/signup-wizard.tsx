"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Building2, Check, Home, Info, Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { Plan, AdvertiserType } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Field } from "@/features/contact/components/field";
import { applyErrors, errorMessage } from "@/features/contact/lib/form";
import { maskCNPJ, maskCPF, maskPhone } from "@/features/contact/lib/masks";
import { RECAPTCHA_ACTIONS, useRecaptcha } from "@/features/contact/use-recaptcha";
import { planPrice, PLAN_RESOURCES } from "@/features/plans/lib/resources";
import { signUp } from "../actions";
import { STEP_FIELDS, ADVERTISER_TYPES, signupSchema, signupInitialValues, type SignupForm as Valores } from "../schemas";

interface Props {
  plans: Plan[];
  initialPlanSlug?: string;
}

type Step = 1 | 2 | 3;

const STEPS: Array<{ n: Step; title: string }> = [
  { n: 1, title: "Perfil" },
  { n: 2, title: "Plano" },
  { n: 3, title: "Seus dados" },
];

const ICONS: Record<AdvertiserType, typeof Home> = { proprietario: Home, corretor: UserRound, imobiliaria: Building2 };

export function SignupWizard({ plans, initialPlanSlug }: Props) {
  const freePlan = plans.find((p) => p.owner_only);
  const paidPlans = plans.filter((p) => !p.owner_only);
  const initialPlan = paidPlans.find((p) => p.slug === initialPlanSlug);

  const [step, setStep] = useState<Step>(initialPlan ? 3 : 1);
  const [sending, startTransition] = useTransition();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const { getToken } = useRecaptcha();

  const form = useForm<Valores>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: {
      ...signupInitialValues,
      type: initialPlan ? "imobiliaria" : "proprietario",
      plan_id: initialPlan?.id ?? "",
    },
  });
  const { register, control, handleSubmit, setError, setValue, trigger, formState: { errors } } = form;
  const type = useWatch({ control, name: "type" });
  const planId = useWatch({ control, name: "plan_id" });
  const owner = type === "proprietario";

  // Proprietário sempre usa o plano gratuito; demais perfis não podem usá-lo.
  useEffect(() => {
    if (owner && freePlan) setValue("plan_id", freePlan.id, { shouldValidate: false });
    else if (!owner && freePlan && planId === freePlan.id) setValue("plan_id", "", { shouldValidate: false });
  }, [owner, freePlan, planId, setValue]);

  // Troca de perfil limpa o documento (CPF <-> CNPJ).
  useEffect(() => {
    setValue("document", "");
  }, [type, setValue]);

  async function advance() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (!ok) return;
    setStep((e) => (e < 3 ? ((e + 1) as Step) : e));
  }

  const onSubmit = handleSubmit((values) => {
    setGeneralError(null);
    startTransition(async () => {
      const recaptcha_token = await getToken(RECAPTCHA_ACTIONS.register);
      let r: Awaited<ReturnType<typeof signUp>>;
      try {
        r = await signUp({ ...values, recaptcha_token });
      } catch (error) {
        // Redirecionamento de sucesso é controle interno do Next: segue normalmente.
        unstable_rethrow(error);
        // Falha de rede ou do servidor (ex.: 502) depois do envio: a conta pode ter sido criada.
        const msg =
          "Não conseguimos confirmar seu cadastro. Antes de enviar de novo, tente entrar com este e-mail e senha em Anunciar: se a conta foi criada, o acesso já funciona.";
        setGeneralError(msg);
        toast.error(msg);
        return;
      }
      // Em sucesso o action redireciona; só chegamos aqui em erro.
      if (!r.ok) {
        applyErrors(r, setError);
        const msg = errorMessage(r, "Revise os campos destacados.");
        setGeneralError(msg);
        toast.error(msg);
        if (r.errors?.plan_id) setStep(2);
        else if (r.errors?.type) setStep(1);
      }
    });
  });

  const chosenPlan = plans.find((p) => p.id === planId);
  const paidPlan = Boolean(chosenPlan?.monthly_price);

  return (
    <div className="card-elevated p-6 sm:p-8">
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Etapas do cadastro">
        {STEPS.map((e) => {
          const completed = e.n < step;
          const current = e.n === step;
          return (
            <li key={e.n} className="flex flex-col gap-2">
              <div className={cn("h-1.5 rounded-full", completed || current ? "bg-brand" : "bg-muted")} />
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span className={cn("flex size-5 items-center justify-center rounded-full text-[11px] font-bold", completed ? "bg-brand text-brand-foreground" : current ? "bg-brand-soft text-brand ring-1 ring-brand" : "bg-muted text-muted-foreground")}>
                  {completed ? <Check className="size-3" aria-hidden /> : e.n}
                </span>
                <span className={cn("font-medium", current ? "text-foreground" : "text-muted-foreground")}>{e.title}</span>
              </div>
            </li>
          );
        })}
      </ol>

      <form onSubmit={onSubmit} noValidate>
        {/* ------------------------------------------------------- Etapa 1 */}
        {step === 1 && (
          <section aria-labelledby="etapa-perfil">
            <h2 id="etapa-perfil" className="text-xl font-bold">
              Quem é você?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">O perfil define o documento, o plano e os recursos disponíveis.</p>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <div role="radiogroup" aria-label="Perfil" className="mt-6 grid gap-3 sm:grid-cols-3">
                  {ADVERTISER_TYPES.map((t) => {
                    const Icon = ICONS[t.value];
                    const active = field.value === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => field.onChange(t.value)}
                        className={cn(
                          "flex flex-col items-start gap-3 rounded-xl border p-5 text-left transition-all hover:border-brand/50 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                          active && "border-brand bg-brand-soft/60 ring-1 ring-brand",
                        )}
                      >
                        <span className={cn("flex size-10 items-center justify-center rounded-lg", active ? "bg-brand text-brand-foreground" : "bg-muted text-brand")}>
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span>
                          <span className="block font-semibold">{t.title}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">{t.description}</span>
                        </span>
                        <span className="mt-auto text-xs font-medium text-muted-foreground">Documento: {t.document}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            />
            {errors.type && <p className="mt-2 text-xs text-destructive">{errors.type.message}</p>}
          </section>
        )}

        {/* ------------------------------------------------------- Etapa 2 */}
        {step === 2 && (
          <section aria-labelledby="etapa-plano">
            <h2 id="etapa-plano" className="text-xl font-bold">
              {owner ? "Seu plano" : "Escolha o plano"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {owner ? "Proprietários anunciam gratuitamente." : "Você pode trocar de plano a qualquer momento. Não há pagamento online: a ativação é confirmada pela nossa equipe."}
            </p>

            {owner && freePlan ? (
              <div className="mt-6 flex flex-col gap-4 rounded-xl border border-brand bg-brand-soft/50 p-5 sm:flex-row sm:items-center">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                  <Check className="size-6" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="font-semibold">{freePlan.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {freePlan.properties} {freePlan.properties === 1 ? "anúncio" : "anúncios"} · até {freePlan.photos} fotos por anúncio · contato direto com interessados
                  </p>
                </div>
                <span className="font-heading text-2xl font-bold text-brand">Grátis</span>
              </div>
            ) : (
              <Controller
                control={control}
                name="plan_id"
                render={({ field }) => (
                  <div role="radiogroup" aria-label="Plano" className="mt-6 grid gap-3 sm:grid-cols-2">
                    {paidPlans.map((p) => {
                      const active = field.value === p.id;
                      const price = planPrice(p);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => field.onChange(p.id)}
                          className={cn(
                            "relative flex flex-col gap-3 rounded-xl border p-5 text-left transition-all hover:border-brand/50 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                            active && "border-brand bg-brand-soft/60 ring-1 ring-brand",
                          )}
                        >
                          {p.recommended && <span className="absolute top-3 right-3 rounded-full bg-highlight px-2 py-0.5 text-[11px] font-semibold">Mais escolhido</span>}
                          <span className="font-semibold">{p.name}</span>
                          <span className="flex items-baseline gap-1">
                            <span className="font-heading text-2xl font-bold text-brand">{price.principal}</span>
                            <span className="text-xs text-muted-foreground">{price.suffix}</span>
                          </span>
                          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            {PLAN_RESOURCES.map((r) => {
                              const v = r.value(p);
                              if (v === false) return null;
                              return (
                                <li key={r.key} className="flex items-center gap-1">
                                  <Check className="size-3 text-success" aria-hidden />
                                  {typeof v === "string" ? `${v} ${r.label.toLowerCase()}` : r.label}
                                </li>
                              );
                            })}
                          </ul>
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            )}
            {errors.plan_id && <p className="mt-2 text-xs text-destructive">{errors.plan_id.message}</p>}
          </section>
        )}

        {/* ------------------------------------------------------- Etapa 3 */}
        {step === 3 && (
          <section aria-labelledby="etapa-dados" className="space-y-6">
            <div>
              <h2 id="etapa-dados" className="text-xl font-bold">
                Seus dados
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Perfil <strong className="text-foreground">{ADVERTISER_TYPES.find((t) => t.value === type)?.title}</strong>
                {chosenPlan && (
                  <>
                    {" "}
                    · Plano <strong className="text-foreground">{chosenPlan.name}</strong>
                  </>
                )}{" "}
                <button type="button" onClick={() => setStep(1)} className="text-brand underline-offset-4 hover:underline">
                  alterar
                </button>
              </p>
            </div>

            {generalError && (
              <Alert variant="destructive">
                <AlertDescription>{generalError}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={owner ? "Nome completo" : type === "imobiliaria" ? "Nome da imobiliária" : "Nome completo"} htmlFor="cad-nome" required error={errors.name?.message} className="sm:col-span-2">
                <Input id="cad-nome" className="h-10" autoComplete={type === "imobiliaria" ? "organization" : "name"} aria-invalid={!!errors.name} {...register("name")} />
              </Field>
              <Field label={type === "imobiliaria" ? "CNPJ" : "CPF"} htmlFor="cad-documento" required error={errors.document?.message}>
                <Input
                  id="cad-documento"
                  inputMode="numeric"
                  className="h-10"
                  placeholder={type === "imobiliaria" ? "00.000.000/0000-00" : "000.000.000-00"}
                  aria-invalid={!!errors.document}
                  {...register("document", { onChange: (e) => setValue("document", type === "imobiliaria" ? maskCNPJ(e.target.value) : maskCPF(e.target.value)) })}
                />
              </Field>
              <Field label="E-mail" htmlFor="cad-email" required error={errors.email?.message} tip="Será seu login no painel.">
                <Input id="cad-email" type="email" className="h-10" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
              </Field>
              <Field label="Senha" htmlFor="cad-senha" required error={errors.password?.message} tip="Mínimo de 6 caracteres.">
                <Input id="cad-senha" type="password" className="h-10" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
              </Field>
              <Field label="Confirmar senha" htmlFor="cad-senha2" required error={errors.confirm_password?.message}>
                <Input id="cad-senha2" type="password" className="h-10" autoComplete="new-password" aria-invalid={!!errors.confirm_password} {...register("confirm_password")} />
              </Field>
              <Field label="Telefone 1" htmlFor="cad-tel1" required error={errors.phone?.message}>
                <Input id="cad-tel1" type="tel" inputMode="tel" className="h-10" placeholder="(24) 99999-9999" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone", { onChange: (e) => setValue("phone", maskPhone(e.target.value)) })} />
              </Field>
              <Field label="Telefone 2 / WhatsApp" htmlFor="cad-tel2" error={errors.phone2?.message}>
                <Input id="cad-tel2" type="tel" inputMode="tel" className="h-10" placeholder="(24) 99999-9999" aria-invalid={!!errors.phone2} {...register("phone2", { onChange: (e) => setValue("phone2", maskPhone(e.target.value)) })} />
              </Field>

              {!owner && (
                <>
                  <Field label="Pessoa de contato" htmlFor="cad-contato" error={errors.contact?.message}>
                    <Input id="cad-contato" className="h-10" {...register("contact")} />
                  </Field>
                  <Field label="CRECI" htmlFor="cad-creci" required error={errors.creci?.message}>
                    <Input id="cad-creci" className="h-10" placeholder="Ex.: J-1234 ou 12345" aria-invalid={!!errors.creci} {...register("creci")} />
                  </Field>
                  <Field label="Site" htmlFor="cad-site" error={errors.site?.message}>
                    <Input id="cad-site" type="url" inputMode="url" className="h-10" placeholder="https://" autoComplete="url" {...register("site")} />
                  </Field>
                  <Field label="Cupom de desconto" htmlFor="cad-cupom" error={errors.coupon?.message}>
                    <Input id="cad-cupom" className="h-10" {...register("coupon")} />
                  </Field>
                  <Field label="Endereço" htmlFor="cad-endereco" error={errors.address?.message} className="sm:col-span-2">
                    <Input id="cad-endereco" className="h-10" autoComplete="street-address" {...register("address")} />
                  </Field>
                </>
              )}
            </div>

            <Controller
              control={control}
              name="accepted_terms"
              render={({ field }) => (
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-start gap-3 text-sm">
                    <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" aria-invalid={!!errors.accepted_terms} />
                    <span>
                      Li e aceito os{" "}
                      <Link href="/termos-de-uso" target="_blank" className="font-medium text-brand underline-offset-4 hover:underline">
                        Termos de Uso
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.accepted_terms && <p className="text-xs font-medium text-destructive">{errors.accepted_terms.message}</p>}
                </div>
              )}
            />

            {paidPlan && (
              <p className="flex items-start gap-2 rounded-lg bg-brand-soft/60 p-3 text-sm text-foreground/80">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                Seu cadastro é criado agora; o plano {chosenPlan?.name} será ativado após confirmação da nossa equipe. Enquanto isso você já pode preparar seus anúncios.
              </p>
            )}
          </section>
        )}

        {/* --------------------------------------------------------- Ações */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
          {step > 1 ? (
            <Button type="button" variant="ghost" onClick={() => setStep((e) => (e - 1) as Step)} disabled={sending}>
              <ArrowLeft data-icon="inline-start" />
              Voltar
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Já tem conta?{" "}
              <Link href="/anunciar" className="font-medium text-brand underline-offset-4 hover:underline">
                Entrar
              </Link>
            </p>
          )}
          {step < 3 ? (
            <Button type="button" size="lg" onClick={advance}>
              Continuar
              <ArrowRight data-icon="inline-end" />
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={sending} className="bg-cta text-cta-foreground hover:bg-cta/90">
              {sending ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <Check data-icon="inline-start" />}
              {sending ? "Criando conta..." : "Criar minha conta"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
