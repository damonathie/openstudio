import type { Picture } from "./picture"

export const SUBJECTS = ["Scène", "Personnage", "Produit"]
export const IMAGE_RATIOS = ["16:9", "9:16", "3:4", "1:1"]
export const COUNTS = [1, 2, 4]

type Illustration = { src: string; subject: string; words: string[] }

// Les illustrations d’origine d’OpenStudio, avec les mots qui les évoquent dans une description.
const ILLUSTRATIONS: Illustration[] = [
  {
    src: "/img/pirogue.svg",
    subject: "Scène",
    words: ["pirogue", "bateau", "voilier", "mer", "lagune", "fleuve", "peche", "pecheur", "coucher"],
  },
  {
    src: "/img/baobab.svg",
    subject: "Scène",
    words: ["baobab", "arbre", "savane", "matin", "village", "nature", "foret", "champ"],
  },
  {
    src: "/img/marche.svg",
    subject: "Scène",
    words: ["marche", "nuit", "rue", "ville", "etal", "guirlande", "foule", "fete", "lumieres"],
  },
  {
    src: "/img/dunes.svg",
    subject: "Scène",
    words: ["dune", "dunes", "desert", "sable", "silhouette", "sahara", "lompoul"],
  },
  {
    src: "/img/corniche.svg",
    subject: "Scène",
    words: ["voiture", "route", "corniche", "ocean", "auto", "conduire", "taxi", "dakar"],
  },
  {
    src: "/img/personnage.svg",
    subject: "Personnage",
    words: ["femme", "homme", "personnage", "boubou", "portrait", "heroine", "heros", "fille", "garcon"],
  },
  {
    src: "/img/flacon.svg",
    subject: "Produit",
    words: ["flacon", "parfum", "produit", "bouteille", "petale", "petales", "creme", "maquillage"],
  },
]

// Quatre propositions différentes : cadrage et couleurs.
const VARIATIONS: Omit<Picture, "src" | "ratio">[] = [
  {},
  { filter: "sepia(0.35) saturate(1.5) brightness(1.05)", zoom: 1.25, x: 55, y: 60 },
  { filter: "saturate(0.55) brightness(0.8) contrast(1.15)", zoom: 1.1, x: 46, y: 50 },
  { filter: "hue-rotate(190deg) saturate(1.15)", zoom: 1.4, x: 50, y: 60 },
]

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z]+/)

// Choisit l’illustration la plus proche de la description, puis du sujet.
function illustrationFor(prompt: string, subject: string, seed: number) {
  const words = new Set(wordsOf(prompt))
  const score = (item: Illustration) =>
    item.words.filter((word) => words.has(word)).length * 2 + (item.subject === subject ? 1 : 0)
  const best = Math.max(...ILLUSTRATIONS.map(score))
  const candidates = ILLUSTRATIONS.filter((item) => score(item) === best)
  return candidates[seed % candidates.length].src
}

// Les images d’une génération simulée. seed : change le résultat d’une génération à l’autre.
export function pictures(
  {
    prompt,
    subject,
    ratio,
    reference,
  }: { prompt: string; subject: string; ratio: string; reference: string },
  count: number,
  seed: number
): Picture[] {
  const src = reference || illustrationFor(prompt, subject, seed)
  return Array.from({ length: count }, (_, index) => ({
    src,
    ratio,
    ...VARIATIONS[(seed + index) % VARIATIONS.length],
  }))
}

// Galerie d’exemple.
export const EXAMPLES: (Picture & { id: string; prompt: string; subject: string })[] = [
  {
    id: "pirogue",
    src: "/img/pirogue.svg",
    prompt: "Pirogue au coucher du soleil",
    subject: "Scène",
    ratio: "16:9",
  },
  {
    id: "flacon",
    src: "/img/flacon.svg",
    prompt: "Flacon de parfum parmi des pétales",
    subject: "Produit",
    ratio: "1:1",
  },
  {
    id: "baobab",
    src: "/img/baobab.svg",
    prompt: "Baobab dans la lumière du matin",
    subject: "Scène",
    ratio: "3:4",
  },
  {
    id: "marche",
    src: "/img/marche.svg",
    prompt: "Marché de nuit et ses guirlandes",
    subject: "Scène",
    ratio: "16:9",
  },
  {
    id: "personnage",
    src: "/img/personnage.svg",
    prompt: "Fiche personnage, femme au boubou bleu",
    subject: "Personnage",
    ratio: "16:9",
  },
  {
    id: "dunes",
    src: "/img/dunes.svg",
    prompt: "Silhouette sur la crête d’une dune",
    subject: "Scène",
    ratio: "3:4",
  },
  {
    id: "corniche",
    src: "/img/corniche.svg",
    prompt: "Voiture rouge au bord de l’océan, la nuit",
    subject: "Scène",
    ratio: "16:9",
  },
  {
    id: "pirogue-froide",
    src: "/img/pirogue.svg",
    prompt: "Pirogue, lumière froide",
    subject: "Scène",
    ratio: "1:1",
    filter: "hue-rotate(150deg) saturate(0.7)",
  },
  {
    id: "dunes-encre",
    src: "/img/dunes.svg",
    prompt: "Dunes en noir et blanc",
    subject: "Scène",
    ratio: "16:9",
    filter: "grayscale(1) contrast(1.15)",
  },
  {
    id: "corniche-chaude",
    src: "/img/corniche.svg",
    prompt: "Voiture rouge, tons chauds",
    subject: "Scène",
    ratio: "16:9",
    filter: "sepia(0.55) saturate(1.5)",
  },
  {
    id: "flacon-bleu",
    src: "/img/flacon.svg",
    prompt: "Flacon de parfum, tons bleus",
    subject: "Produit",
    ratio: "3:4",
    filter: "hue-rotate(190deg)",
  },
  {
    id: "marche-passe",
    src: "/img/marche.svg",
    prompt: "Marché de nuit, tons passés",
    subject: "Scène",
    ratio: "1:1",
    filter: "saturate(0.55) brightness(1.1)",
  },
]
