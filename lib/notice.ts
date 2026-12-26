"use client"

import { useSyncExternalStore } from "react"

// Message bref commun à tous les écrans, affiché par le composant Notice.
let current = ""
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function show(notice: string) {
  current = notice
  listeners.forEach((listener) => listener())
}

export function notify(notice: string) {
  clearTimeout(timer)
  show(notice)
  timer = setTimeout(() => show(""), 3500)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useNotice = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => ""
  )
