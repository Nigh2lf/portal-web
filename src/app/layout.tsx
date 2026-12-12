import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { GoogleAnalytics } from "@/components/layout/google-analytics";
import { NavegacaoProgresso } from "@/components/layout/navegacao-progresso";
import { SiteConfigProvider } from "@/components/layout/site-config";
import { Toaster } from "@/components/ui/sonner";
import { getPortal } from "@/lib/tenant/get-portal";
import { montarMetadata } from "@/lib/seo/metadata";
import "./globals.css";

const inter = Inter({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-heading", subsets: ["latin"], display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const portal = await getPortal();
  const i = portal.icones;
  return {
    ...montarMetadata(portal),
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? `https://${portal.dominio}`),
    icons: i
      ? {
          icon: [
            { url: i.favicon, sizes: "any" },
            { url: i.icon_192, type: "image/png", sizes: "192x192" },
            { url: i.icon_512, type: "image/png", sizes: "512x512" },
          ],
          apple: [{ url: i.apple, sizes: "180x180" }],
          shortcut: i.favicon,
        }
      : { icon: "/favicon.ico" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const portal = await getPortal();
  return { themeColor: portal.cor_primaria, width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const portal = await getPortal();
  const siteConfig = {
    // Chave do cadastro do portal; a variável de ambiente vale como padrão para todos.
    recaptchaSiteKey: portal.recaptcha_site_key || process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || null,
    ga4Id: portal.ga4_id,
  };
  return (
    <html lang="pt-BR" data-portal={portal.slug} className={`${inter.variable} ${jakarta.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <SiteConfigProvider value={siteConfig}>
          {/* useSearchParams exige Suspense; a barra não tem fallback. */}
          <Suspense>
            <NavegacaoProgresso />
          </Suspense>
          {children}
          <Toaster richColors position="top-center" />
        </SiteConfigProvider>
        <GoogleAnalytics id={portal.ga4_id} />
      </body>
    </html>
  );
}
