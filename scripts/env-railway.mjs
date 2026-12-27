// Recopie dans .env.local les accès à la base et au stockage de Railway, sans les afficher ni toucher au reste.
// Avant la première fois : npx -y @railway/cli@latest login. Ensuite : npm run env:railway.
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const PROJECT = "5a140dfc-7ea9-457c-83c2-c375f8278e24"
const FILE = ".env.local"

function variablesOf(service) {
  // Une seule ligne sans aucune donnée extérieure : sous Windows, npx ne se lance que par l’invite de commandes.
  const command = `npx -y @railway/cli@latest variable list --project ${PROJECT} --environment production --service ${service} --json`
  const { status, stdout } = spawnSync(command, {
    shell: true,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  })
  if (status !== 0) {
    console.error(
      "\nRailway n’a pas répondu. Connecte-toi avec : npx -y @railway/cli@latest login, puis recommence."
    )
    process.exit(1)
  }
  return JSON.parse(stdout.slice(stdout.indexOf("{")))
}

const site = variablesOf("site")
const values = {
  // Le site publié passe par le réseau privé de Railway ; ce PC et Trigger.dev, par l’adresse publique.
  DATABASE_URL: variablesOf("Postgres").DATABASE_PUBLIC_URL,
  S3_ENDPOINT: site.S3_ENDPOINT,
  S3_REGION: site.S3_REGION,
  S3_BUCKET: site.S3_BUCKET,
  S3_ACCESS_KEY_ID: site.S3_ACCESS_KEY_ID,
  S3_SECRET_ACCESS_KEY: site.S3_SECRET_ACCESS_KEY,
}
const missing = Object.keys(values).filter((name) => !values[name])
if (missing.length) {
  console.error(`Railway ne donne pas : ${missing.join(", ")}. ${FILE} n’a pas été modifié.`)
  process.exit(1)
}

// Next.js et Node ne lisent pas ces signes de la même façon : mieux vaut s’arrêter que d’écrire une valeur fausse.
const unsafe = Object.keys(values).filter((name) => /[$"\\\r\n]/.test(values[name]))
if (unsafe.length) {
  console.error(`À recopier à la main, car la valeur contient un signe spécial : ${unsafe.join(", ")}.`)
  process.exit(1)
}

const before = existsSync(FILE) ? readFileSync(FILE, "utf8") : ""
const eol = before.includes("\r\n") ? "\r\n" : "\n"
const lines = before
  .split(/\r?\n/)
  .filter((line) => !Object.keys(values).some((name) => line.startsWith(`${name}=`)))
while (lines.length && !lines.at(-1).trim()) lines.pop()
const added = Object.entries(values).map(([name, value]) => `${name}="${value}"`)
writeFileSync(FILE, [...lines, ...added, ""].join(eol))
console.log(`${FILE} est à jour : ${Object.keys(values).join(", ")}.`)
