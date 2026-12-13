import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRepository } from "@/lib/api";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { formatLongDate, formatDocument } from "@/lib/utils/format";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { ProfileForm } from "@/features/panel/components/profile-form";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Meu cadastro", noindex: true, path: "/painel/perfil" });
}

const TYPE_LABEL = { proprietario: "Proprietário", corretor: "Corretor", imobiliaria: "Imobiliária" } as const;

export default async function ProfilePage() {
  const session = await requireSession("/painel/perfil");
  const repo = await getRepository();
  const [advertiser, plans] = await Promise.all([repo.getAdvertiser(session.advertiser_id), repo.listPlans()]);
  if (!advertiser) notFound();
  const plan = plans.find((p) => p.id === advertiser.plan_id);

  return (
    <div className="flex flex-col gap-6">
      <PanelHeader title="Meu cadastro" description="Atualize seus dados de contato. Documento, tipo de conta e plano não podem ser alterados por aqui." crumbs={[{ name: "Meu cadastro" }]} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProfileForm advertiser={advertiser} />
        </div>
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Informações da conta</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Tipo de conta</dt>
                <dd className="font-medium">{TYPE_LABEL[advertiser.type]}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">{advertiser.type === "imobiliaria" ? "CNPJ" : "CPF"}</dt>
                <dd className="font-medium tabular-nums">{formatDocument(advertiser.document)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Plano</dt>
                <dd className="font-medium">{plan?.name ?? "--"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Cadastrado em</dt>
                <dd className="font-medium">{formatLongDate(advertiser.registered_at)}</dd>
              </div>
              {advertiser.url_xml && (
                <div>
                  <dt className="text-xs text-muted-foreground">Integração XML</dt>
                  <dd className="truncate font-medium" title={advertiser.url_xml}>
                    {advertiser.url_xml}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">Para alterar documento ou plano, fale com o portal pela página de contato.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
