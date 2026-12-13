import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getRepository } from "@/lib/api";
import { getSession } from "@/lib/auth/session";
import { JsonLd, organizationJsonLd } from "@/lib/seo/json-ld";
import { getPortal } from "@/lib/tenant/get-portal";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [portal, session, repo] = await Promise.all([getPortal(), getSession(), getRepository()]);
  const portals = await repo.listPortals();
  return (
    <>
      <Header portal={portal} session={session} />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer portal={portal} portals={portals} />
      <JsonLd data={organizationJsonLd(portal)} />
    </>
  );
}
