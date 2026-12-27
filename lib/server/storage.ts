import { AwsClient } from "aws4fetch"

// Stockage d’objets (S3) : le bucket « videos » de Railway. Il est privé, tout passe par le serveur.

const VARIABLES = [
  "S3_ENDPOINT",
  "S3_REGION",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
] as const

export const missingStorage = () => VARIABLES.filter((name) => !process.env[name])

async function send(key: string, init: RequestInit) {
  const missing = missingStorage()
  if (missing.length) throw new Error(`Stockage non réglé : ${missing.join(", ")}`)
  const env = process.env as unknown as Record<(typeof VARIABLES)[number], string>
  const client = new AwsClient({
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    region: env.S3_REGION,
    service: "s3",
    retries: 3,
  })
  const endpoint = new URL(env.S3_ENDPOINT)
  return client.fetch(`${endpoint.protocol}//${env.S3_BUCKET}.${endpoint.host}/${key}`, init)
}

async function refused(action: string, response: Response) {
  return new Error(
    `${action} : le stockage répond ${response.status} ${(await response.text()).slice(0, 300)}`
  )
}

export async function putFile(key: string, file: Uint8Array<ArrayBuffer>, type: string) {
  const response = await send(key, { method: "PUT", body: file, headers: { "content-type": type } })
  if (!response.ok) throw await refused("Enregistrement impossible", response)
}

// null si le fichier n’existe pas.
export async function getFile(key: string, signal?: AbortSignal): Promise<Response | null> {
  const response = await send(key, { signal })
  if (response.status === 404) return null
  if (!response.ok) throw await refused("Lecture impossible", response)
  return response
}

export async function deleteFile(key: string) {
  const response = await send(key, { method: "DELETE" })
  if (!response.ok && response.status !== 404) throw await refused("Suppression impossible", response)
}
