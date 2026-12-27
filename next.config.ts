import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    // Sans clés, Clerk créerait une autre application au lieu de signaler l’oubli.
    NEXT_PUBLIC_CLERK_KEYLESS_DISABLED: "1",
    // Le navigateur doit savoir si les vraies vidéos sont ouvertes sur le site publié : voir lib/seedance.ts.
    NEXT_PUBLIC_REAL_VIDEO: process.env.OPENSTUDIO_PUBLIC ?? "",
  },
  redirects: async () => [
    // L’adresse de la première version, retirée, mène à l’accueil.
    { source: "/ancien/:path*", destination: "/", permanent: false },
    // Certains navigateurs et robots ne cherchent l’icône qu’à cette adresse.
    { source: "/favicon.ico", destination: "/icon.svg", permanent: false },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
}

export default nextConfig
