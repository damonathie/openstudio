import { execFile } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

import type { VideoRequest } from "@/lib/seedance"

// Seedance avec les crédits d’un forfait Higgsfield, par leur outil officiel installé sur ce PC :
//   npm install -g @higgsfield/cli  puis  higgsfield auth login
// Réservé à un usage personnel : les crédits dépensés sont ceux du compte connecté.

const run = promisify(execFile)

// Une explication à montrer telle quelle.
export class HiggsfieldError extends Error {}

// Cherche le programme lui-même à côté de la commande « higgsfield ». Le lancer directement, sans passer
// par une invite de commandes, évite qu’une description contenant des symboles soit exécutée.
function findProgram() {
  const name = process.platform === "win32" ? "hf.exe" : "hf"
  for (const folder of (process.env.PATH ?? process.env.Path ?? "").split(path.delimiter)) {
    if (!folder) continue
    for (const modules of ["node_modules", "../lib/node_modules"]) {
      const program = path.join(/* turbopackIgnore: true */ folder, modules, "@higgsfield/cli/vendor", name)
      if (existsSync(program)) return program
    }
  }
  throw new HiggsfieldError(
    "L’outil Higgsfield est introuvable : lance npm install -g @higgsfield/cli, puis relance le site."
  )
}

function explain(details: string) {
  if (/workspace/i.test(details)) {
    return "Choisis ton espace Higgsfield : lance higgsfield workspace list, puis higgsfield workspace set suivi de l’identifiant."
  }
  if (/auth|login|expired|unauthorized|401/i.test(details)) {
    return "Tu n’es pas connecté à Higgsfield : lance higgsfield auth login dans ton terminal."
  }
  if (/credit|balance|payment|402/i.test(details)) return "Il ne te reste pas assez de crédits Higgsfield."
  if (/real person|face|nsfw|moderation|sensitive|policy/i.test(details)) {
    return "Higgsfield a refusé cette demande : reformule la description ou change d’image."
  }
  return "Higgsfield n’a pas pu traiter cette demande. Le détail est dans ton terminal."
}

async function higgsfield(args: string[], timeout: number): Promise<unknown> {
  const program = findProgram()
  try {
    const { stdout } = await run(program, [...args, "--json", "--no-color"], {
      timeout,
      maxBuffer: 10_000_000,
      windowsHide: true,
      env: { ...process.env, HIGGSFIELD_NO_UPDATE_CHECK: "1" },
    })
    return JSON.parse(stdout)
  } catch (error) {
    const { stdout = "", stderr = "" } = error as { stdout?: string; stderr?: string }
    console.error("[higgsfield]", stderr || stdout || error)
    throw new HiggsfieldError(explain(`${stderr} ${stdout}`))
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isJobId = (value: unknown): value is string => typeof value === "string" && UUID.test(value)

// L’outil rend une liste d’identifiants, ou la fiche de la génération.
function jobIdIn(answer: unknown): string | undefined {
  if (isJobId(answer)) return answer
  if (Array.isArray(answer)) return answer.map(jobIdIn).find(Boolean)
  if (answer && typeof answer === "object") {
    const { id, job_id, jobs } = answer as Record<string, unknown>
    return [id, job_id, jobs].map(jobIdIn).find(Boolean)
  }
}

export async function startHiggsfield(model: string, settings: VideoRequest): Promise<string> {
  const images = await mkdtemp(path.join(tmpdir(), "openstudio-"))
  try {
    const args = ["generate", "create", model]
    // Un « @ » ou un tiret en tête aurait un sens particulier pour l’outil.
    args.push("--prompt", settings.prompt.replace(/^[@-]+/, "").trim() || "Anime cette image avec naturel.")
    for (const [flag, image] of [
      ["--start-image", settings.start],
      ["--end-image", settings.end],
    ]) {
      if (!image) continue
      const [header, data] = image.split(",")
      const file = path.join(/* turbopackIgnore: true */ images, `${flag.slice(2)}.${header.slice(11, header.indexOf(";"))}`)
      await writeFile(file, Buffer.from(data, "base64"))
      args.push(flag, file)
    }
    args.push("--mode", settings.start ? "omni_reference" : "t2v")
    args.push("--aspect_ratio", settings.start ? "auto" : settings.ratio)
    args.push("--resolution", settings.resolution, "--duration", String(settings.duration))
    args.push("--generate_audio", String(settings.sound))
    const answer = await higgsfield(args, 180_000)
    const id = jobIdIn(answer)
    if (id) return id
    console.error("[higgsfield] réponse inattendue", JSON.stringify(answer).slice(0, 2000))
    throw new HiggsfieldError("Réponse inattendue : regarde sur higgsfield.ai si la vidéo a bien été lancée.")
  } finally {
    await rm(images, { recursive: true, force: true })
  }
}

type Status = { state: "pending" } | { state: "failed"; reason: string } | { state: "ready"; url: string }

export async function higgsfieldStatus(id: string): Promise<Status> {
  const answer = await higgsfield(["generate", "get", id], 60_000)
  const job = (Array.isArray(answer) ? answer[0] : answer) as Record<string, unknown> | null
  const status = String(job?.status ?? "").toLowerCase()
  if (status === "completed") {
    return typeof job?.result_url === "string"
      ? { state: "ready", url: job.result_url }
      : { state: "failed", reason: "La vidéo est prête sur higgsfield.ai, mais son lien est introuvable." }
  }
  if (status === "nsfw") {
    return { state: "failed", reason: "Higgsfield a refusé cette demande : reformule la description." }
  }
  if (/fail|cancel|error/.test(status)) {
    return { state: "failed", reason: "La génération a échoué chez Higgsfield." }
  }
  return { state: "pending" }
}
