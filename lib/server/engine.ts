import type { VideoRequest } from "@/lib/seedance"

// Une façon de produire une vidéo : voir higgsfield.ts et vercel.ts.
export type Engine = {
  start: (model: string, settings: VideoRequest) => Promise<Started>
  status: (model: string, operation: Operation) => Promise<Status>
}

// Référence de la génération chez le fournisseur.
export type Operation = string | number | boolean | null | Operation[] | { [key: string]: Operation }
// clean : efface ce qui n’a servi qu’au calcul.
export type Started = { operation: Operation; clean?: () => Promise<void> }

export type Status =
  | { state: "pending" }
  | { state: "failed"; reason: string }
  // file : une adresse, valable peu de temps, ou le fichier lui-même.
  | { state: "ready"; file: string | Uint8Array<ArrayBuffer> }

// Une explication à montrer telle quelle à l’écran.
export class VideoError extends Error {
  name = "VideoError"
}
