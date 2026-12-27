// Met la base à jour : applique, dans l’ordre, les fichiers de db/migrations pas encore appliqués.
// Lancé par Railway avant chaque mise en ligne (railway.json), ou à la main : npm run db:migrate.
import { readdir, readFile } from "node:fs/promises"

import pg from "pg"

import { connectionFor } from "../lib/server/db-connection.mjs"

const folder = new URL("../db/migrations/", import.meta.url)

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manque : lance d’abord npm run env:railway.")
  process.exit(1)
}

const client = new pg.Client(connectionFor(process.env.DATABASE_URL))
try {
  await client.connect()
  // Une seule mise à jour à la fois, même si deux partent ensemble.
  await client.query("select pg_advisory_lock(20261227)")
  await client.query(
    "create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())"
  )
  const { rows } = await client.query("select name from migrations")
  const applied = new Set(rows.map((row) => row.name))
  const files = (await readdir(folder)).filter((name) => name.endsWith(".sql")).sort()
  for (const name of files.filter((file) => !applied.has(file))) {
    await client.query("begin")
    await client.query(await readFile(new URL(name, folder), "utf8"))
    await client.query("insert into migrations (name) values ($1)", [name])
    await client.query("commit")
    console.log(`Appliqué : ${name}`)
  }
  console.log("Base à jour.")
} catch (error) {
  console.error("Mise à jour de la base impossible :", error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await client.end().catch(() => {})
}
