import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Sans clés, Clerk créerait une autre application au lieu de signaler l’oubli.
  env: { NEXT_PUBLIC_CLERK_KEYLESS_DISABLED: "1" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
