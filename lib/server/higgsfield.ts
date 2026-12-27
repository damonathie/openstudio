import { execFile } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

import { VideoError, type Engine } from "./engine"

// Seedance avec les crédits d’un forfait Higgsfield, par leur outil officiel installé sur ce PC :
//   npm install -g @higgsfield/cli  puis  higgsfield auth login
// Réservé à un usage personnel : les crédits dépensés sont ceux du compte connecté.

const run = promisify(execFile)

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
  throw new VideoError(
    "L’outil Higgsfield est introuvable : lance npm install -g @higgsfield/cli, puis relance npx trigger.dev@latest dev."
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
  // Cause non prévue : la phrase de l’outil est montrée telle quelle, sauf sur un site publié.
  const reason = details
    .match(/Error:\s*(.+)/i)?.[1]
    .trim()
    .slice(0, 300)
  return reason && process.env.NODE_ENV !== "production"
    ? `Higgsfield a répondu : « ${reason} »`
    : "Higgsfield n’a pas pu traiter cette demande. Le détail est dans Trigger.dev."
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
    const {
      stdout = "",
      stderr = "",
      killed,
    } = error as { stdout?: string; stderr?: string; killed?: boolean }
    console.error("[higgsfield]", stderr || stdout || error)
    if (killed) {
      throw new VideoError(
        "Higgsfield n’a pas répondu à temps : regarde sur higgsfield.ai si la vidéo a été lancée."
      )
    }
    throw new VideoError(explain(`${stderr} ${stdout}`.trim() || String(error)))
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isJobId = (value: unknown): value is string => typeof value === "string" && UUID.test(value)

// L’outil rend une liste d’identifiants, ou la fiche de la génération.
function jobIdIn(answer: unknown): string | undefined {
  if (isJobId(answer)) return answer
  if (Array.isArray(answer)) return answer.map(jobIdIn).find(Boolean)
  if (answer && typeof answer === "object") {
    const { id, job_id, jobs } = answer as Record<string, unknown>
    return [id, job_id, jobs].map(jobIdIn).find(Boolean)
  }
}

const start: Engine["start"] = async (model, settings) => {
  const images = await mkdtemp(path.join(tmpdir(), "openstudio-"))
  try {
    const args = ["generate", "create", model]
    // Un « @ » ou un tiret en tête, même après une espace, aurait un sens particulier pour l’outil.
    args.push(
      "--prompt",
      settings.prompt.replace(/^[\s@-]+/, "").trimEnd() || "Anime cette image avec naturel."
    )
    for (const [flag, image] of [
      ["--start-image", settings.start],
      ["--end-image", settings.end],
    ]) {
      if (!image) continue
      const [header, data] = image.split(",")
      const file = path.join(
        /* turbopackIgnore: true */ images,
        `${flag.slice(2)}.${header.slice(11, header.indexOf(";"))}`
      )
      await writeFile(file, Buffer.from(data, "base64"))
      args.push(flag, file)
    }
    // Seedance 2.0 devine le mode ; Seedance 2.5 le demande.
    if (model === "seedance_2_5") args.push("--mode", settings.start ? "omni_reference" : "t2v")
    args.push("--aspect_ratio", settings.start ? "auto" : settings.ratio)
    args.push("--resolution", settings.resolution, "--duration", String(settings.duration))
    args.push("--generate_audio", String(settings.sound))
    const answer = await higgsfield(args, 180_000)
    const id = jobIdIn(answer)
    if (id) return { operation: id }
    console.error("[higgsfield] réponse inattendue", JSON.stringify(answer).slice(0, 2000))
    throw new VideoError("Réponse inattendue : regarde sur higgsfield.ai si la vidéo a bien été lancée.")
  } finally {
    await rm(images, { recursive: true, force: true })
  }
}

const status: Engine["status"] = async (_model, id) => {
  if (!isJobId(id)) throw new VideoError("Génération Higgsfield introuvable.")
  const answer = await higgsfield(["generate", "get", id], 60_000)
  const job = (Array.isArray(answer) ? answer[0] : answer) as Record<string, unknown> | null
  const state = String(job?.status ?? "").toLowerCase()
  if (state === "completed") {
    return typeof job?.result_url === "string"
      ? { state: "ready", file: job.result_url }
      : { state: "failed", reason: "La vidéo est prête sur higgsfield.ai, mais son lien est introuvable." }
  }
  if (state === "nsfw") {
    return { state: "failed", reason: "Higgsfield a refusé cette demande : reformule la description." }
  }
  if (/fail|cancel|error/.test(state)) {
    return { state: "failed", reason: "La génération a échoué chez Higgsfield." }
  }
  return { state: "pending" }
}

export const higgsfieldEngine: Engine = { start, status }
