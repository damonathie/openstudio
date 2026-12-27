import { SEEDANCE_NAMES } from "./seedance"

// Contenu de démonstration de la nouvelle interface. À remplacer par de vraies données.
export const NAV = [
  { label: "Explorer", href: "/" },
  { label: "Vidéo", href: "/video" },
  { label: "Image", href: "/image" },
  { label: "Audio", href: "/audio" },
]

const SHADE = "linear-gradient(180deg, transparent 40%, rgb(10 11 13 / 0.62) 74%, rgb(10 11 13 / 0.94) 100%)"
// Vignette d’un effet : son décor, assombri vers le bas pour que le titre reste lisible.
export const posterOf = (preset: Preset) => `${SHADE}, ${preset.scene}`

export const GRADIENTS = {
  aurora: "linear-gradient(135deg, #0c1134 0%, #28338c 38%, #e2447c 80%, #f7a56a 100%)",
  frames: "linear-gradient(200deg, #f7e2ba 0%, #e18f47 40%, #8a2a37 78%, #35111e 100%)",
  camera: "linear-gradient(150deg, #c9e9e3 0%, #4fa2a6 45%, #24596a 75%, #0a1d2a 100%)",
  sunset:
    "linear-gradient(180deg, #f3b987 0%, #dc755d 28%, #7c486b 52%, #2c2d52 75%, #131d3b 88%, #060b18 100%)",
  general: "linear-gradient(150deg, #1d1d27 0%, #28323a 32%, #7d5f49 62%, #3a322f 85%, #222325 100%)",
  result: "linear-gradient(118deg, #21203f 0%, #d2304f 34%, #f5b533 62%, #2f3a5b 92%)",
  upload: "linear-gradient(120deg, #ff4d73 0%, #7c35d8 48%, #5b93e6 100%)",
}

export type Motion = "push" | "pull" | "pan" | "rise" | "orbit" | "shake"
export type Preset = { id: string; name: string; scene: string; motion: Motion }

export const PRESETS: Preset[] = [
  {
    id: "general",
    name: "Général",
    motion: "push",
    scene: "linear-gradient(160deg, #586b7c 0%, #2f3c49 32%, #655549 62%, #1a1b1f 100%)",
  },
  {
    id: "dolly-zoom",
    name: "Zoom compensé",
    motion: "pull",
    scene: "linear-gradient(200deg, #f6d6c4 0%, #c67f68 58%, #6b433f 100%)",
  },
  {
    id: "neon-city",
    name: "Ville néon",
    motion: "pan",
    scene: "linear-gradient(155deg, #2e0a4e 0%, #dc2a7c 52%, #2f6e78 100%)",
  },
  {
    id: "crash-zoom",
    name: "Zoom éclair",
    motion: "push",
    scene: "linear-gradient(185deg, #b4c4d6 0%, #55708e 58%, #1c2a3c 100%)",
  },
  {
    id: "fpv-drone",
    name: "Drone FPV",
    motion: "rise",
    scene: "linear-gradient(185deg, #a5d2ea 0%, #e2c487 46%, #4c5a2c 100%)",
  },
  {
    id: "in-the-dark",
    name: "Dans le noir",
    motion: "push",
    scene: "linear-gradient(165deg, #1a1b22 0%, #3c3f4b 55%, #57534f 100%)",
  },
  {
    id: "bullet-time",
    name: "Bullet Time",
    motion: "orbit",
    scene: "linear-gradient(155deg, #0c3c2c 0%, #2fa56b 55%, #a4b98a 100%)",
  },
  {
    id: "360-orbit",
    name: "Orbite 360",
    motion: "orbit",
    scene: "linear-gradient(200deg, #f4b92e 0%, #e0552a 52%, #3a1020 100%)",
  },
  {
    id: "cgi-breakdown",
    name: "Coulisses 3D",
    motion: "pull",
    scene: "linear-gradient(185deg, #d6dbe1 0%, #828b98 56%, #2b2f36 100%)",
  },
  {
    id: "handheld",
    name: "À l’épaule",
    motion: "shake",
    scene: "linear-gradient(155deg, #3a285c 0%, #9a76cc 56%, #6d5a70 100%)",
  },
  {
    id: "golden-hour",
    name: "Heure dorée",
    motion: "pan",
    scene: "linear-gradient(165deg, #ead6b2 0%, #bd9361 48%, #4f381f 100%)",
  },
  {
    id: "underwater",
    name: "Sous l’eau",
    motion: "rise",
    scene: "linear-gradient(205deg, #0f3148 0%, #2a7ba0 52%, #5f7f86 100%)",
  },
  {
    id: "red-room",
    name: "Chambre rouge",
    motion: "push",
    scene: "linear-gradient(145deg, #4b0c1c 0%, #cf3a50 60%, #8a5a3e 100%)",
  },
  {
    id: "slow-shutter",
    name: "Pose longue",
    motion: "pan",
    scene: "linear-gradient(165deg, #22262b 0%, #4a5160 60%, #565c60 100%)",
  },
  {
    id: "miniature",
    name: "Miniature",
    motion: "pull",
    scene: "linear-gradient(205deg, #f5e7a4 0%, #86b168 55%, #2c4a2c 100%)",
  },
]

export const TRENDING = ["dolly-zoom", "neon-city", "fpv-drone", "bullet-time", "360-orbit", "handheld"].map(
  (id) => PRESETS.find((p) => p.id === id)!
)

// Seedance est réel, par la route app/api/video. Les autres sont des démonstrations.
export const MODELS: { name: string; isNew?: boolean }[] = [
  ...SEEDANCE_NAMES.map((name) => ({ name, isNew: true })),
  { name: "Aurora 2.0" },
  { name: "Aurora 2.0 Turbo" },
  { name: "Drift 1.5 Fast" },
  { name: "Drift 1.5" },
  { name: "Lumen Pro" },
]

export const DURATIONS = [5, 8, 10]
export const RATIOS = ["16:9", "9:16", "1:1"]
export const RESOLUTIONS = ["720p", "1080p"]

export const presetById = (id: string) => PRESETS.find((preset) => preset.id === id) ?? PRESETS[0]
