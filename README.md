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
- `lib/data.js` : données de démonstration, ambiances, outils, voix et adresses des pages.
- `public/img/` : illustrations.
- `prototype/` : l'ancienne version en HTML simple, gardée pour référence.

## Ce qui est simulé

La création d'images et de vidéos (`run` et `makeImages`), une partie de l'audio (`makeSound`), les
retouches, le téléchargement et l'export. Rien n'est enregistré au rechargement, sauf le thème.
Les clés d'un futur moteur vidéo iront dans `.env.local`, lu côté serveur uniquement.
