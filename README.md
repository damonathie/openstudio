# OpenStudio

Studio de création vidéo : images, plans, bande-son et montage. Next.js, React.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000. Next.js demande Node.js 20.9 ou plus récent.

## Nouvelle interface

L'interface sombre, construite d'après la maquette, est à l'adresse `/`. Elle est purement visuelle pour l'instant : les
boutons mènent d'un écran à l'autre, sans rien générer ni enregistrer.

- `app/(studio)/` : les écrans Explorer, Vidéo (création, édition, presets, historique, fiche), Image et Audio (quatre modes, historique).
- `components/studio/` : les mises en page et blocs partagés (`Workspace`, `CreateVideoPanel`, `PresetCard`...).
- `lib/studio.ts`, `lib/edit-tools.ts`, `lib/audio.ts`, `lib/images.ts` : le contenu de démonstration.
- `app/globals.css` : le thème.

La première version, fonctionnelle, reste disponible à l'adresse `/ancien`. Les sections suivantes la décrivent.

## Où trouver quoi

- `app/ancien/` : une adresse par page, et les styles communs dans `ancien.css` (couleurs des thèmes nuit et jour).
- `components/Studio.jsx` : l'état et les actions de l'application.
- `components/screens/` : l'affichage de chaque écran.
- `lib/storage.js` : l'enregistrement du travail dans le navigateur.
- `lib/data.js` : données de démonstration, ambiances, outils, voix et adresses des pages.
- `public/img/` : illustrations.
- `prototype/` : l'ancienne version en HTML simple, gardée pour référence.

## Ce qui est simulé

La création d'images et de vidéos (`run` et `makeImages`), une partie de l'audio (`makeSound`), les
retouches, le téléchargement et l'export.
Les clés d'un futur moteur vidéo iront dans `.env.local`, lu côté serveur uniquement.

## Ce qui est enregistré

Les plans, les images, les sons, le montage, les vidéos importées et les réglages sont gardés dans le
navigateur (IndexedDB), sans serveur ni compte. Ils restent propres à chaque appareil et disparaissent si on
efface les données du site ou si on choisit « Repartir de la démo » en bas de « Mes plans ». La vidéo de référence de l'écran Vidéo et les générations en cours ne sont pas gardées.
