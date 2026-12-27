import type { VideoChoices, VideoRecord } from "@/lib/seedance"

import { query, transaction } from "./db"
import type { Operation } from "./engine"

// Les vidéos de chaque compte, dans la table « videos » (db/migrations). Le site et les tâches de fond s’en servent.

const PUBLIC = `id, status, error, settings, favorite,
  (extract(epoch from created_at) * 1000)::float8 as "createdAt",
  (extract(epoch from finished_at) * 1000)::float8 as "finishedAt"`

// Au-delà, les plus anciennes restent en ligne, mais ne sont plus proposées.
export const LIST_LIMIT = 50

type Listed = VideoRecord & { runId: string | null }

// Les demandes jamais parties chez Trigger.dev n’apparaissent pas : le même envoi peut encore les reprendre.
export const listVideos = (user: string) =>
  query<Listed>(
    `select ${PUBLIC}, run_id as "runId" from videos
     where user_id = $1 and deleted_at is null and run_id is not null
     order by created_at desc limit ${LIST_LIMIT}`,
    [user]
  )

export type Reserved = { id: string; runId: string | null }

// Réserve une place dans la limite sur 24 heures. null : limite atteinte.
// Le verrou évite que deux demandes simultanées prennent la même dernière place.
export async function reserveVideo(
  user: string,
  requestId: string,
  settings: VideoChoices,
  limit: number
): Promise<Reserved | null> {
  return transaction(async (db) => {
    await db.query("select pg_advisory_xact_lock(hashtext($1))", [user])
    const known = await db.query<Reserved>(
      `select id, run_id as "runId" from videos where user_id = $1 and request_id = $2`,
      [user, requestId]
    )
    if (known.rows[0]) return known.rows[0]
    // Une vidéo en échec ne compte que si elle a été lancée chez le fournisseur : elle a pu être facturée.
    const { rows } = await db.query<{ used: number }>(
      `select count(*)::int as used from videos
       where user_id = $1 and created_at > now() - interval '24 hours'
         and (status <> 'failed' or operation is not null)
         and (run_id is not null or created_at > now() - interval '10 minutes')`,
      [user]
    )
    if (rows[0].used >= limit) return null
    const added = await db.query<Reserved>(
      `insert into videos (user_id, request_id, settings) values ($1, $2, $3) returning id, run_id as "runId"`,
      [user, requestId, JSON.stringify(settings)]
    )
    return added.rows[0]
  })
}

export const attachRun = (id: string, runId: string) =>
  query("update videos set run_id = $2 where id = $1", [id, runId])

// Faux si la vidéo n’existe pas, est supprimée ou a déjà été lancée : la tâche ne doit alors rien payer.
export async function startVideo(id: string, runId: string) {
  const rows = await query(
    `update videos set status = 'running', run_id = $2
     where id = $1 and status = 'queued' and deleted_at is null returning id`,
    [id, runId]
  )
  return rows.length > 0
}

export const saveOperation = (id: string, operation: Operation) =>
  query("update videos set operation = $2 where id = $1", [id, JSON.stringify(operation)])

// Une vidéo déjà prête ne redevient jamais un échec.
export const failVideo = (id: string, error: string) =>
  query(
    `update videos set status = 'failed', error = $2, finished_at = now()
     where id = $1 and status in ('queued', 'running')`,
    [id, error]
  )

export type StoredVideo = {
  user: string
  status: VideoRecord["status"]
  settings: VideoChoices
  operation: Operation | null
  fileKey: string | null
}

export async function findVideo(id: string): Promise<StoredVideo | undefined> {
  const [video] = await query<StoredVideo>(
    `select user_id as "user", status, settings, operation, file_key as "fileKey"
     from videos where id = $1 and deleted_at is null`,
    [id]
  )
  return video
}

// Faux si la vidéo a été supprimée entre-temps.
export async function finishVideo(id: string, key: string, size: number) {
  const rows = await query(
    `update videos set status = 'ready', error = null, file_key = $2, file_size = $3,
       finished_at = coalesce(finished_at, now())
     where id = $1 and deleted_at is null returning id`,
    [id, key, size]
  )
  return rows.length > 0
}

// Les deux suivantes ne touchent que les vidéos du compte. Faux si elle n’y est pas.
export async function setFavorite(user: string, id: string, favorite: boolean) {
  const rows = await query(
    "update videos set favorite = $3 where id = $2 and user_id = $1 and deleted_at is null returning id",
    [user, id, favorite]
  )
  return rows.length > 0
}

export async function removeVideo(user: string, id: string) {
  const rows = await query(
    "update videos set deleted_at = now() where id = $2 and user_id = $1 and deleted_at is null returning id",
    [user, id]
  )
  return rows.length > 0
}
