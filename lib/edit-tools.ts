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
  // Demande un moteur d’IA : l’outil est seulement simulé.
  ai?: boolean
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
    ai: true,
  },
  {
    id: "extend",
    name: "Prolonger",
    summary: "Tenir la fin",
    title: "Fais durer ton plan",
    description: "La dernière image est tenue avec un lent zoom, le temps d’une phrase ou d’un titre.",
    icon: FastForwardIcon,
    options: ["+5 s", "+10 s"],
  },
  {
    id: "reframe",
    name: "Recadrer",
    summary: "Changer de format",
    title: "Un plan, tous les formats",
    description: "Passe du paysage au vertical ou au carré, en choisissant la partie de l’image à garder.",
    icon: CropIcon,
    options: ["16:9", "9:16", "1:1"],
  },
  {
    id: "relight",
    name: "Éclairer",
    summary: "Changer l’heure",
    title: "Même lieu, autre heure",
    description: "Les couleurs et la lumière changent, le cadrage reste identique.",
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
    ai: true,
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
    ai: true,
    options: ["50 images/s", "100 images/s"],
  },
  {
    id: "enhance",
    name: "Améliorer",
    summary: "Gagner en netteté",
    title: "Plus de détails, même image",
    description: "Les contours et le contraste sont renforcés, sans changer l’image.",
    icon: SparklesIcon,
    options: ["Léger", "Marqué"],
    isNew: true,
  },
]
