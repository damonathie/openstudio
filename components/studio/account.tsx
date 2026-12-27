"use client"

import { frFR } from "@clerk/localizations"
import { ClerkProvider, Show, SignInButton, useAuth, UserButton } from "@clerk/nextjs"
import { shadcn } from "@clerk/ui/themes"
import { useEffect } from "react"

import { Button } from "@/components/ui/button"
import { forgetLaunch } from "@/lib/pending-launch"
import { resumePaused } from "@/lib/video-store"

// Les textes de Clerk vouvoient : les plus visibles sont repris ici.
const FRENCH = {
  ...frFR,
  signIn: {
    ...frFR.signIn,
    start: { ...frFR.signIn?.start, actionText: "Tu n’as pas encore de compte ?" },
    password: { ...frFR.signIn?.password, title: "Entre ton mot de passe" },
    emailCode: { ...frFR.signIn?.emailCode, title: "Regarde ta messagerie" },
  },
  signUp: {
    ...frFR.signUp,
    start: { ...frFR.signUp?.start, title: "Crée ton compte", actionText: "Tu as déjà un compte ?" },
    emailCode: { ...frFR.signUp?.emailCode, title: "Regarde ta messagerie" },
  },
}

export function AccountProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider localization={FRENCH} appearance={{ theme: shadcn }}>
      <AccountWatcher />
      {children}
    </ClerkProvider>
  )
}

// Changer de compte peut redonner accès à des vidéos en pause.
function AccountWatcher() {
  const { userId } = useAuth()
  useEffect(() => {
    if (userId) resumePaused()
  }, [userId])
  return null
}

export function AccountButton() {
  return (
    <div className="flex h-9 min-w-9 items-center justify-end">
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button size="lg" className="px-3 font-semibold" onClick={forgetLaunch}>
            Se connecter
          </Button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  )
}
