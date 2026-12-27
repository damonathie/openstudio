import { Pool, type PoolClient } from "pg"

import { connectionFor } from "./db-connection.mjs"

// Connexion à Postgres. À n’importer que côté serveur.

// Gardée entre deux rechargements du code en développement.
const shared = globalThis as { openstudioPool?: Pool }

function pool() {
  if (shared.openstudioPool) return shared.openstudioPool
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manque")
  const created = new Pool({
    ...connectionFor(process.env.DATABASE_URL),
    max: 5,
    // Une connexion laissée ouverte empêcherait Railway d’endormir le site et la base.
    idleTimeoutMillis: 5_000,
  })
  // Sans cette ligne, une connexion au repos coupée par le réseau arrêterait le programme.
  created.on("error", (error) => console.error("[postgres]", error.message))
  return (shared.openstudioPool = created)
}

export async function query<Row extends object>(text: string, values: unknown[] = []): Promise<Row[]> {
  return (await pool().query<Row>(text, values)).rows
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect()
  try {
    await client.query("begin")
    const result = await work(client)
    await client.query("commit")
    client.release()
    return result
  } catch (error) {
    // Une connexion dans un état incertain n’est pas réutilisée.
    client.release(true)
    throw error
  }
}

// À appeler avant une longue attente : une tâche mise en pause perd ses connexions.
export async function closeDb() {
  const current = shared.openstudioPool
  shared.openstudioPool = undefined
  await current?.end()
}
