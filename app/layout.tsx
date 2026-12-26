import type { Metadata } from "next";
import StudioShell from "@/components/StudioShell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "OpenStudio", template: "%s | OpenStudio" },
  description: "Crée des images, des vidéos et leur bande-son, puis monte-les.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <StudioShell />
        {children}
      </body>
    </html>
  );
}
