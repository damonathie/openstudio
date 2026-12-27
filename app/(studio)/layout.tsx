import type { Metadata } from "next"

import { AccountProvider } from "@/components/studio/account"
import { Notice } from "@/components/studio/notice"
import { SiteHeader } from "@/components/studio/site-header"

import "../globals.css"

const DESCRIPTION = "Crée des vidéos, des images et du son à partir d’une simple description."
// Fourni par Railway : sans lui, l’image d’aperçu des liens partagés pointerait vers ce PC.
const DOMAIN = process.env.RAILWAY_PUBLIC_DOMAIN

// L’image d’aperçu est opengraph-image.png, à côté de ce fichier.
export const metadata: Metadata = {
  metadataBase: new URL(DOMAIN ? `https://${DOMAIN}` : "http://localhost:3000"),
  title: { default: "OpenStudio", template: "%s | OpenStudio" },
  description: DESCRIPTION,
  openGraph: { type: "website", locale: "fr_FR", siteName: "OpenStudio" },
  twitter: { card: "summary_large_image" },
}

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className="dark">
      <body className="flex min-h-dvh flex-col lg:h-dvh">
        <AccountProvider>
          <SiteHeader />
          {children}
          <Notice />
        </AccountProvider>
      </body>
    </html>
  )
}
