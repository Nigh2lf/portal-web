import Script from "next/script";

const GA4_ID = /^G-[A-Z0-9]{4,20}$/;

/**
 * GA4 do portal (legado: `G_Analytics` no Global.php). As visualizações de página nas
 * navegações do App Router saem pela medição otimizada do GA4 (mudanças no histórico).
 */
export function GoogleAnalytics({ id }: { id: string | null }) {
  if (!id || !GA4_ID.test(id) || process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
