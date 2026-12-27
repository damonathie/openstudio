"use client"

import { useSyncExternalStore } from "react"

import { notify } from "./notice"
import { createStorage } from "./storage"

// Socle commun à la création de vidéos et d’images : un formulaire et une liste de créations, partagés par
// tous les écrans et gardés dans le navigateur. La génération est simulée : une création est prête quand
// son heure « readyAt » est passée, même après un rechargement. Une vraie génération n’a pas d’heure connue :
// son « readyAt » reste infini jusqu’à l’arrivée du résultat (voir update).

export type Creation = {
  id: string
  createdAt: number
  readyAt: number
  favorite: boolean
  // Raison de l’échec, si la génération n’a pas abouti.
  failed?: string
}

type State<Form, Item> = { loaded: boolean; now: number; form: Form; error: string; items: Item[] }

export const isReady = (item: Creation, now: number) => now >= item.readyAt

export const progressOf = ({ createdAt, readyAt }: Creation, now: number) =>
  Math.min(99, Math.max(1, Math.round(((now - createdAt) / (readyAt - createdAt)) * 100)))

export function madeOn(createdAt: number, now: number) {
  if (now && now - createdAt < 60_000) return "À l’instant"
  const day = (time: number) => new Date(time).toDateString()
  if (now && day(createdAt) === day(now)) return "Aujourd’hui"
  return new Date(createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
}

// Le jour d’une création, pour regrouper une liste.
export function dayOf(createdAt: number, now: number) {
  const day = (time: number) => new Date(time).toDateString()
  if (now && day(createdAt) === day(now)) return "Aujourd’hui"
  return new Date(createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
}

export function createCreationStore<Form extends object, Item extends Creation>({
  name,
  emptyForm,
  examples,
  generationMs,
  readyNotice,
  filesOf = () => [],
  onLoad = () => {},
  repair = (form) => form,
}: {
  // Nom de la base dans le navigateur.
  name: string
  emptyForm: Form
  examples: Item[]
  generationMs: number
  readyNotice: (count: number) => string
  // Les fichiers dont le formulaire et les créations ont encore besoin ; les autres sont effacés.
  filesOf?: (form: Form, items: Item[]) => string[]
  // Appelé quand le travail enregistré vient d’être lu.
  onLoad?: () => void
  // Remet à jour un formulaire enregistré par une version précédente.
  repair?: (form: Form) => Form
}) {
  const INITIAL: State<Form, Item> = { loaded: false, now: 0, form: emptyForm, error: "", items: examples }

  let state = INITIAL
  const listeners = new Set<() => void>()
  const storage = createStorage(name)

  let files: Record<string, Blob> = {}
  let started = false
  // Changements faits avant la fin de la lecture du travail enregistré.
  let early: Partial<Form> = {}
  let ticker: ReturnType<typeof setInterval> | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let savedAt = 0
  let storageFailed = false
  let channel: BroadcastChannel | undefined

  function set(patch: Partial<State<Form, Item>>, save = false) {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
    if (save) scheduleSave()
  }

  // L’horloge ne tourne que pendant une génération.
  function watchJobs() {
    const pending = state.items.some((item) => !item.failed && !isReady(item, Date.now()))
    if (pending && !ticker) ticker = setInterval(tick, 200)
    if (!pending) {
      clearInterval(ticker)
      ticker = undefined
    }
  }

  function tick() {
    const now = Date.now()
    const finished = state.items.filter((item) => !isReady(item, state.now) && isReady(item, now)).length
    set({ now })
    if (finished) notify(readyNotice(finished))
    watchJobs()
  }

  // Une action isolée est enregistrée aussitôt ; des changements rapprochés (la frappe) sont regroupés.
  function scheduleSave() {
    if (!state.loaded) return
    if (Date.now() - savedAt > 400) void save()
    else saveTimer ??= setTimeout(save, 400)
  }

  async function save() {
    clearTimeout(saveTimer)
    saveTimer = undefined
    savedAt = Date.now()
    try {
      const needed = filesOf(state.form, state.items).filter((id) => files[id])
      files = Object.fromEntries(needed.map((id) => [id, files[id]]))
      await storage.saveWork({ form: state.form, items: state.items }, files)
      storageFailed = false
      channel?.postMessage("saved")
    } catch (error) {
      if (storageFailed) return
      storageFailed = true
      notify(
        error instanceof DOMException && error.name === "QuotaExceededError"
          ? "Le navigateur n’a plus de place : tes derniers ajouts ne seront pas gardés"
          : "Enregistrement impossible : ton travail sera perdu en fermant la page"
      )
    }
  }

  async function load() {
    try {
      const { data, videos } = await storage.loadWork()
      files = { ...videos, ...files }
      // Ce qui a été saisi ou créé pendant la lecture est conservé.
      const added = state.loaded ? [] : state.items.filter((item) => !examples.includes(item))
      const changed = !state.loaded && (added.length > 0 || Object.keys(early).length > 0)
      // « videos » : nom de la liste dans les premiers enregistrements.
      const saved: Item[] = data?.items ?? data?.videos ?? examples
      set(
        {
          loaded: true,
          now: Date.now(),
          form: repair({ ...emptyForm, ...data?.form, ...early }),
          items: [...added, ...saved],
        },
        changed
      )
    } catch {
      set({ loaded: true, now: Date.now() })
    }
    early = {}
    watchJobs()
    onLoad()
  }

  function start() {
    if (started) return
    started = true
    const flush = () => {
      if (saveTimer) void save()
    }
    window.addEventListener("beforeunload", flush)
    window.addEventListener("pagehide", flush)
    document.addEventListener("visibilitychange", flush)
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(name)
      // Un autre onglet vient d’enregistrer : on reprend son travail.
      channel.onmessage = () => void load()
    }
    void load()
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    start()
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    useStore: <T>(select: (state: State<Form, Item>) => T): T =>
      useSyncExternalStore(
        subscribe,
        () => select(state),
        () => select(INITIAL)
      ),

    isLoaded: () => state.loaded,
    getForm: () => state.form,
    getItems: () => state.items,

    updateForm(patch: Partial<Form>) {
      start()
      if (!state.loaded) early = { ...early, ...patch }
      set({ form: { ...state.form, ...patch }, error: "" }, true)
    },

    // Garde un fichier : à appeler juste avant de le citer dans le formulaire.
    addFile(id: string, file: Blob) {
      files = { ...files, [id]: file }
    },

    getFile: (id: string): Blob | undefined => files[id],

    setError: (error: string) => set({ error }),

    // Lance la génération d’une ou plusieurs créations. Avec une durée nulle, elles sont prêtes aussitôt.
    add(contents: Omit<Item, keyof Creation>[], duration = generationMs) {
      const now = Date.now()
      const items = contents.map(
        (content) =>
          ({
            ...content,
            id: `${now.toString(36)}${Math.random().toString(36).slice(2, 8)}`,
            createdAt: now,
            readyAt: now + duration,
            favorite: false,
          }) as Item
      )
      set({ now, error: "", items: [...items, ...state.items] }, true)
      watchJobs()
    },

    update(id: string, patch: Partial<Item>) {
      set({ items: state.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) }, true)
      // Annonce aussitôt une création qui vient d’arriver.
      tick()
    },

    // Ajoute une création déjà complète, à sa place dans le temps.
    put(item: Item) {
      const others = state.items.filter(({ id }) => id !== item.id)
      set(
        { now: Date.now(), error: "", items: [item, ...others].sort((a, b) => b.createdAt - a.createdAt) },
        true
      )
      watchJobs()
    },

    remove(id: string, notice?: string) {
      set({ items: state.items.filter((item) => item.id !== id) }, true)
      if (notice) notify(notice)
      watchJobs()
    },

    toggleFavorite(id: string) {
      set(
        { items: state.items.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item)) },
        true
      )
    },
  }
}
