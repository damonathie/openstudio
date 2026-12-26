import {
  CropIcon,
  FastForwardIcon,
  ScissorsIcon,
  SparklesIcon,
  SunIcon,
  WandSparklesIcon,
  WavesIcon,
  type LucideIcon,
} from "lucide-react"

export type EditTool = {
  id: string
  name: string
  summary: string
  title: string
  description: string
  icon: LucideIcon
  // Choix proposés. Sans choix, l'outil demande une description.
  options?: string[]
  isNew?: boolean
}

// Les sept outils de transformation de la première version.
export const EDIT_TOOLS: EditTool[] = [
  {
    id: "retouch",
    name: "Retoucher",
    summary: "Changer un détail",
    title: "Change un détail, garde le reste",
    description: "Dis ce qui doit changer : un objet, une tenue, le ciel. Le reste du plan ne bouge pas.",
    icon: WandSparklesIcon,
  },
  {
    id: "extend",
    name: "Prolonger",
    summary: "Ajouter une suite",
    title: "Fais durer ton plan",
    description: "La suite reprend à la dernière image, avec le même mouvement de caméra.",
    icon: FastForwardIcon,
    options: ["+5 s", "+10 s"],
  },
  {
    id: "reframe",
    name: "Recadrer",
    summary: "Changer de format",
    title: "Un plan, tous les formats",
    description: "Passe du paysage au vertical ou au carré. Le décor manquant est complété autour du sujet.",
    icon: CropIcon,
    options: ["16:9", "9:16", "1:1"],
  },
  {
    id: "relight",
    name: "Éclairer",
    summary: "Changer l’heure",
    title: "Même lieu, autre heure",
    description: "La lumière et les ombres sont recalculées, le cadrage reste identique.",
    icon: SunIcon,
    options: ["Soleil du soir", "Voile de poussière", "Ciel couvert", "Nuit en ville"],
  },
  {
    id: "cutout",
    name: "Détourer",
    summary: "Retirer le fond",
    title: "Isole ton sujet",
    description: "Le sujet est posé sur un fond transparent ou uni, prêt à rejoindre un autre décor.",
    icon: ScissorsIcon,
    options: ["Fond transparent", "Fond uni clair"],
    isNew: true,
  },
  {
    id: "smooth",
    name: "Fluidifier",
    summary: "Adoucir le geste",
    title: "Efface les saccades",
    description: "Des images sont ajoutées entre les images existantes, pour un mouvement plus doux.",
    icon: WavesIcon,
    options: ["50 images/s", "100 images/s"],
  },
  {
    id: "enhance",
    name: "Améliorer",
    summary: "Gagner en netteté",
    title: "Plus de détails, même image",
    description: "Les contours et les textures sont affinés, sans changer l’image.",
    icon: SparklesIcon,
    options: ["1080p", "4K"],
    isNew: true,
  },
]
