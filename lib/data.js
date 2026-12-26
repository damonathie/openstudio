// Données de démonstration et réglages proposés dans l'interface.
export const SRC = {
  pirogue: '/img/pirogue.svg',
  dunes: '/img/dunes.svg',
  marche: '/img/marche.svg',
  baobab: '/img/baobab.svg',
  flacon: '/img/flacon.svg',
  corniche: '/img/corniche.svg',
  personnage: '/img/personnage.svg'
};
export const CAMS = [
  ['avant', 'Avancer', 'M4 4h36v26H4zM16 12h12v10H16zM8 8l5 3M36 8l-5 3M8 26l5-3M36 26l-5-3'],
  ['arriere', 'Reculer', 'M14 11h16v12H14zM11 9 4 4m0 5V4h5M33 9l7-5m-5 0h5v5M11 25l-7 5m5 0H4v-5M33 25l7 5m0-5v5h-5'],
  ['lateral', 'Glisser', 'M4 17h36M10 11l-6 6 6 6M34 11l6 6-6 6M22 6v22'],
  ['grue', 'Monter', 'M22 31V4M15 11l7-7 7 7M6 31h32'],
  ['orbite', 'Tourner autour', 'M22 13v8M6 17c0-5 7-9 16-9s16 4 16 9-7 9-16 9c-4 0-7-1-10-2M12 18v6h6'],
  ['fixe', 'Caméra fixe', 'M4 4h36v26H4zM22 12v10M17 17h10']
];
export const RATIO = { '16:9': '16 / 9', '9:16': '9 / 16', '1:1': '1 / 1' };
export const ON = '#F2B01E';
export const TOOLS = [
  {
    key: 'retouch',
    label: 'Retoucher',
    text: 'Changer un détail',
    long: 'Décris le changement : la lumière, un objet, une tenue. Le reste du plan ne bouge pas.',
    text_input: true,
    options: []
  },
  {
    key: 'extend',
    label: 'Prolonger',
    text: 'Ajouter une suite',
    long: 'La suite reprend à la dernière image, avec le même mouvement.',
    options: [
      [5, 'Ajouter 5 secondes'],
      [10, 'Ajouter 10 secondes']
    ]
  },
  {
    key: 'reframe',
    label: 'Recadrer',
    text: 'Changer de format',
    long: "Le décor est complété si le nouveau format montre plus d'espace.",
    options: [
      ['16:9', 'Paysage, 16:9'],
      ['9:16', 'Vertical, 9:16'],
      ['1:1', 'Carré, 1:1']
    ]
  },
  {
    key: 'relight',
    label: 'Éclairer',
    text: "Changer l'heure",
    long: 'La lumière et les ombres sont recalculées, le cadrage reste identique.',
    options: [
      ['doree', 'Soleil du soir'],
      ['harmattan', 'Voile de poussière'],
      ['orage', 'Ciel couvert'],
      ['enseignes', 'Nuit en ville']
    ]
  },
  {
    key: 'cutout',
    label: 'Détourer',
    text: 'Retirer le fond',
    long: 'Le sujet est isolé pour être posé sur un autre décor.',
    options: [
      ['transparent', 'Fond transparent'],
      ['uni', 'Fond uni clair']
    ]
  },
  {
    key: 'smooth',
    label: 'Fluidifier',
    text: 'Adoucir le geste',
    long: 'Des images sont ajoutées entre les images existantes.',
    options: [
      ['50', '50 images par seconde'],
      ['100', '100 images par seconde']
    ]
  },
  {
    key: 'enhance',
    label: 'Améliorer',
    text: 'Gagner en netteté',
    long: "Les contours et les textures sont affinés, sans changer l'image.",
    options: [
      ['1080p', 'Passer en 1080p'],
      ['4K', 'Passer en 4K']
    ]
  }
];
export const MOODS = [
  ['nature', 'Naturelle', 'Les couleurs de ton image', 'none'],
  ['doree', 'Heure dorée', 'Soleil bas, tons chauds', 'sepia(.35) saturate(1.5) brightness(1.05)'],
  ['harmattan', 'Harmattan', 'Poussière claire, relief doux', 'sepia(.45) contrast(.78) brightness(1.15)'],
  ['orage', "Avant l'orage", 'Ciel lourd, couleurs froides', 'saturate(.4) brightness(.72) contrast(1.15)'],
  ['enseignes', 'Enseignes de nuit', 'Teintes électriques', 'sepia(.65) hue-rotate(235deg) saturate(2.4) brightness(.8)'],
  ['lagune', 'Lagune', 'Bleus et verts profonds', 'sepia(.85) hue-rotate(125deg) saturate(1.5) brightness(.85)'],
  ['pellicule', 'Vieille pellicule', 'Tirage passé, bruns légers', 'sepia(.8) contrast(.95)'],
  ['encre', 'Encre', 'Noir et blanc contrasté', 'grayscale(1) contrast(1.35)'],
  ['fete', 'Jour de fête', 'Couleurs franches', 'saturate(1.9) contrast(1.08)']
];
export const moodOf = (k) => MOODS.find((m) => m[0] === k) || MOODS[0];
export const VOICES = [
  ['awa', 'Awa', 'Posée, pour raconter', 1.1, 'female'],
  ['moussa', 'Moussa', 'Grave et calme', 0.6, 'male'],
  ['ines', 'Inès', 'Vive, pour vendre', 1.4, 'female'],
  ['cheikh', 'Cheikh', 'Conteur, plus lent', 0.8, 'male']
];
export const FOLEY = {
  Bruitage: [
    ['vagues', 'Vagues'],
    ['vent', 'Vent'],
    ['pluie', 'Pluie'],
    ['pas', 'Pas sur le sol']
  ],
  Musique: [
    ['calme', 'Thème calme'],
    ['suspense', 'Tension'],
    ['rythme', 'Marche rythmée'],
    ['fete', 'Jour de fête']
  ]
};
export const NOTES = {
  calme: [0.8, 'sine', [220, 277, 330, 415, 330, 277]],
  suspense: [1.1, 'triangle', [110, 117, 110, 104]],
  rythme: [0.24, 'triangle', [196, 0, 262, 196, 294, 0, 262, 220]],
  fete: [0.2, 'triangle', [262, 330, 392, 523, 392, 330, 440, 349]]
};
export const LANE = { Voix: '#8DBAFF', Bruitage: '#7FD0C3', Musique: '#F2B01E' };
export const wave = (seed) => {
  let x = seed * 7919 + 13,
    d = '';
  for (let i = 0; i < 40; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const h = 3 + (x / 2147483648) * 13 * (0.45 + 0.55 * Math.abs(Math.sin(i / 5 + seed)));
    d += 'M' + (i * 5 + 2.5) + ' ' + (18 - h).toFixed(1) + 'V' + (18 + h).toFixed(1);
  }
  return d;
};
export const IDEAS = [
  [
    'Révéler un produit',
    'Produit',
    'flacon',
    'orbite',
    '1:1',
    5,
    'Un flacon de parfum posé parmi des pétales, un reflet glisse lentement sur le verre.'
  ],
  [
    'Arriver par la mer',
    'Voyage',
    'pirogue',
    'avant',
    '16:9',
    5,
    "Une pirogue colorée approche de la plage au coucher du soleil, l'eau scintille."
  ],
  [
    'Ouvrir une histoire la nuit',
    'Récit',
    'corniche',
    'lateral',
    '16:9',
    10,
    "Une voiture roule seule le long de l'océan, phares allumés, sous la pleine lune."
  ],
  [
    'Montrer une ambiance de rue',
    'Voyage',
    'marche',
    'avant',
    '9:16',
    10,
    'Une femme traverse un marché de nuit éclairé par des guirlandes.'
  ],
  [
    'Donner une échelle',
    'Récit',
    'baobab',
    'grue',
    '9:16',
    5,
    "La caméra monte le long d'un baobab géant, une personne attend à son pied."
  ],
  [
    'Installer le calme',
    'Voyage',
    'dunes',
    'arriere',
    '16:9',
    10,
    "Une silhouette marche sur la crête d'une dune, la caméra recule et révèle le désert."
  ]
];

// Adresse de chaque écran.
// Première version de l'application, gardée sous /ancien en attendant de brancher la nouvelle interface.
export const PATHS = {
  ideas: '/ancien',
  image: '/ancien/image',
  create: '/ancien/video',
  generating: '/ancien/video/generation',
  audio: '/ancien/audio',
  library: '/ancien/plans',
  result: '/ancien/plans/fiche',
  montage: '/ancien/montage'
};
export const screenOf = (path) => Object.keys(PATHS).find((k) => PATHS[k] === path) || 'ideas';
