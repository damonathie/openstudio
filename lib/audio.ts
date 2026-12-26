import { FootprintsIcon, WavesIcon, WindIcon, CloudRainIcon } from "lucide-react"

export const AUDIO_TABS = [
  { id: "speech", label: "Lecture", href: "/audio" },
  { id: "voice", label: "Voix", href: "/audio/voice" },
  { id: "translate", label: "Doublage", href: "/audio/translate" },
  { id: "effects", label: "Bruitages", href: "/audio/effects" },
]
export type AudioMode = "speech" | "voice" | "translate" | "effects"

// pitch et rate : lecture par la voix du navigateur. shift : demi-tons ajoutés à un enregistrement.
export const VOICES = [
  {
    id: "awa",
    gender: "female",
    pitch: 1.05,
    rate: 0.95,
    shift: 3,
    name: "Awa",
    tone: "Posée, pour raconter",
    background: "linear-gradient(135deg, #ffd9a8, #ee6c4d)",
  },
  {
    id: "moussa",
    gender: "male",
    pitch: 0.75,
    rate: 0.95,
    shift: -5,
    name: "Moussa",
    tone: "Grave et calme",
    background: "linear-gradient(135deg, #9be3d3, #1f6f78)",
  },
  {
    id: "ines",
    gender: "female",
    pitch: 1.3,
    rate: 1.1,
    shift: 5,
    name: "Inès",
    tone: "Vive, pour vendre",
    background: "linear-gradient(135deg, #f8b4dc, #a62f8f)",
  },
  {
    id: "cheikh",
    gender: "male",
    pitch: 0.9,
    rate: 0.82,
    shift: -3,
    name: "Cheikh",
    tone: "Conteur, plus lent",
    background: "linear-gradient(135deg, #c4c1ff, #4a3fb5)",
  },
]

export const voiceById = (id: string) => VOICES.find((voice) => voice.id === id) ?? VOICES[0]

export const PACES: Record<string, number> = { Lent: 0.8, Normal: 1, Rapide: 1.25 }

export const LANGUAGES = ["Anglais", "Wolof", "Espagnol", "Arabe"]

export const SOUNDS = [
  { name: "Vagues", icon: WavesIcon },
  { name: "Vent", icon: WindIcon },
  { name: "Pluie", icon: CloudRainIcon },
  { name: "Pas", icon: FootprintsIcon },
]

export const EXPLAINERS: Record<AudioMode, { title: string; description: string }> = {
  speech: {
    title: "Écris, puis écoute",
    description: "Rédige ton texte, choisis qui le lit et règle le rythme.",
  },
  voice: {
    title: "Une autre voix, le même jeu",
    description:
      "Les pauses, le souffle et l’émotion restent ceux de ton enregistrement. Seule la hauteur de la voix change.",
  },
  translate: {
    title: "Parle à un nouveau public",
    description: "Ta vidéo est doublée dans une autre langue, avec des lèvres synchronisées si tu veux.",
  },
  effects: {
    title: "Fais parler tes images",
    description: "Superpose ambiance, bruits de pas et musique, seuls ou par-dessus le son de ta vidéo.",
  },
}

// Historique d’exemple.
export const EXAMPLES = [
  {
    id: "mer",
    voice: "awa",
    text: "Chaque soir, la mer ramène ceux qui savent l’écouter.",
    day: Date.UTC(2026, 11, 21, 12),
  },
  {
    id: "marche",
    voice: "cheikh",
    text: "Au marché, la nuit a toujours une histoire à vendre.",
    day: Date.UTC(2026, 11, 21, 11),
  },
  {
    id: "flacon",
    voice: "ines",
    text: "Trois notes, un flacon, tout un été.",
    day: Date.UTC(2026, 11, 18, 12),
  },
  {
    id: "baobab",
    voice: "moussa",
    text: "Sous le baobab, personne n’est pressé.",
    day: Date.UTC(2026, 10, 26, 12),
  },
  {
    id: "dunes",
    voice: "awa",
    text: "Suis les dunes jusqu’à ce que le vent se taise.",
    day: Date.UTC(2026, 10, 26, 11),
  },
]
