# OpenStudio

Studio de création vidéo : images, plans, bande-son et montage. Next.js, React.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000. Next.js demande Node.js 20.9 ou plus récent.

## Où trouver quoi

- `app/` : une adresse par page, et les styles communs dans `globals.css` (couleurs des thèmes nuit et jour).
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
