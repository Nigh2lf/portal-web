import type { Metadata } from "next";
import { requireSession } from "@/lib/auth/session";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPortal } from "@/lib/tenant/get-portal";
import { PanelHeader } from "@/features/panel/components/panel-header";
import { PasswordForm } from "@/features/panel/components/password-form";

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  return buildMetadata(portal, { title: "Trocar senha", noindex: true, path: "/painel/senha" });
}

export default async function PasswordPage() {
  await requireSession("/painel/senha");
  return (
    <div className="flex flex-col gap-6">
      <PanelHeader title="Trocar senha" description="Mantenha sua conta segura com uma senha que só você conheça." crumbs={[{ name: "Trocar senha" }]} />
      <PasswordForm />
    </div>
  );
}
