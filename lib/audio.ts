import { FootprintsIcon, WavesIcon, WindIcon, CloudRainIcon } from "lucide-react"

export const AUDIO_TABS = [
  { id: "speech", label: "Lecture", href: "/audio" },
  { id: "voice", label: "Voix", href: "/audio/voice" },
  { id: "translate", label: "Doublage", href: "/audio/translate" },
  { id: "effects", label: "Bruitages", href: "/audio/effects" },
]
export type AudioMode = "speech" | "voice" | "translate" | "effects"

export const VOICES = [
  {
    id: "awa",
    name: "Awa",
    tone: "Posée, pour raconter",
    background: "linear-gradient(135deg, #ffd9a8, #ee6c4d)",
  },
  {
    id: "moussa",
    name: "Moussa",
    tone: "Grave et calme",
    background: "linear-gradient(135deg, #9be3d3, #1f6f78)",
  },
  {
    id: "ines",
    name: "Inès",
    tone: "Vive, pour vendre",
    background: "linear-gradient(135deg, #f8b4dc, #a62f8f)",
  },
  {
    id: "cheikh",
    name: "Cheikh",
    tone: "Conteur, plus lent",
    background: "linear-gradient(135deg, #c4c1ff, #4a3fb5)",
  },
]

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
      "Les pauses, le souffle et l’émotion restent ceux de ton enregistrement. Seule la voix change.",
  },
  translate: {
    title: "Parle à un nouveau public",
    description: "Ta vidéo est doublée dans une autre langue, avec des lèvres synchronisées si tu veux.",
  },
  effects: {
    title: "Fais parler tes images",
    description: "Superpose ambiance, bruits de pas et musique, chacun sur sa piste et calé sur l’image.",
  },
}

export const RECORDINGS = [
  {
    day: "Aujourd’hui",
    items: [
      {
        id: 1,
        voice: "awa",
        title: "Awa",
        text: "Chaque soir, la mer ramène ceux qui savent l’écouter.",
        seed: 3,
      },
      {
        id: 2,
        voice: "cheikh",
        title: "Cheikh",
        text: "Au marché, la nuit a toujours une histoire à vendre.",
        seed: 8,
      },
    ],
  },
  {
    day: "21 décembre 2026",
    items: [{ id: 3, voice: "ines", title: "Inès", text: "Trois notes, un flacon, tout un été.", seed: 14 }],
  },
  {
    day: "18 décembre 2026",
    items: [
      { id: 4, voice: "moussa", title: "Moussa", text: "Sous le baobab, personne n’est pressé.", seed: 21 },
      {
        id: 5,
        voice: "awa",
        title: "Awa",
        text: "Suis les dunes jusqu’à ce que le vent se taise.",
        seed: 27,
      },
    ],
  },
]
