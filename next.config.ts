import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Só em `next dev`: libera os scripts de desenvolvimento para outro endereço, como o
  // IP da máquina na rede ao testar pelo celular (ex.: DEV_ALLOWED_ORIGINS=192.168.1.4).
  allowedDevOrigins: process.env.DEV_ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean),
  // Em desenvolvimento, mostra cada fetch da API e se veio do cache (HIT/MISS/SKIP).
  logging: { fetches: { fullUrl: true } },
  images: {
    // Fotos de imóveis integrados por XML ficam no servidor de cada anunciante,
    // então qualquer host é aceito; S3 e mocks entram no mesmo padrão. Muitos feeds
    // ainda mandam `http://` (às vezes com redirecionamento para https, que o
    // otimizador segue): o navegador recebe a imagem pelo nosso domínio em https.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
    // As versões otimizadas ficam em `.next/cache/images`; sem limite o disco do
    // servidor (16 GB, compartilhado) enche. As mais antigas saem primeiro.
    maximumDiskCacheSize: 2_000_000_000,
  },
  experimental: {
    serverActions: { bodySizeLimit: "20mb" },
    // Com `proxy.ts`, o corpo passa antes por um buffer que corta em 10 MB por padrão;
    // sem igualar ao limite da server action, o envio de fotos chegava truncado.
    proxyClientMaxBodySize: "20mb",
    // Atrás do nginx (reverse proxy), sem isto o Next monta URL absoluta (ex. em
    // redirects de route handler) com o host:porta do próprio `next start`
    // (localhost:3000) em vez do Host repassado pelo proxy. Existe e funciona no
    // runtime do Next 16 (ver resolve-routes.js), mas não está no tipo público.
    // @ts-expect-error -- trustHostHeader é um experimental interno, sem tipagem pública
    trustHostHeader: true,
  },
};

export default nextConfig;
