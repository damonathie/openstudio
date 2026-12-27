import { clerkMiddleware } from "@clerk/nextjs/server"

// Lit la connexion de chaque visiteur. N’interdit rien : chaque route vérifie elle-même, voir lib/server/video-api.ts.
export default clerkMiddleware()

export const config = {
  matcher: [
    // Toutes les pages, sauf les fichiers internes de Next.js et les fichiers statiques.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
}
