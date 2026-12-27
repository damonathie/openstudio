import type { Metadata } from "next"

import { AccountProvider } from "@/components/studio/account"
import { Notice } from "@/components/studio/notice"
import { SiteHeader } from "@/components/studio/site-header"

import "../globals.css"

export const metadata: Metadata = {
  title: { default: "OpenStudio", template: "%s | OpenStudio" },
  description: "Crée des vidéos, des images et du son à partir d’une simple description.",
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
