import type { NextConfig } from "next";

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
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
