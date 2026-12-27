# OpenStudio

Studio de création de vidéos, d'images et de sons. Next.js, React.

## Démarrer

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:3000. Next.js demande Node.js 20.9 ou plus récent.

## L'application

La création de vidéo fonctionne : formulaire, effets, génération simulée,
historique et fiche. L'image aussi : création, galerie, fiche, téléchargement en PNG et envoi vers la vidéo. L'audio aussi : lecture de texte par la voix du
navigateur, changement de voix, bruitages (téléchargeables en WAV) ; seul le doublage est simulé. La modification de vidéo
travaille sur un vrai fichier importé : lumière, cadrage, fin prolongée et netteté, avec export ; les outils qui
demandent une IA (`ai` dans `lib/edit-tools.ts`) sont simulés.

- `app/(studio)/` : les écrans Explorer, Vidéo (création, édition, presets, historique, fiche), Image et Audio (quatre modes, historique).
- `components/studio/` : les mises en page et blocs partagés (`Workspace`, `CreateVideoPanel`, `PresetCard`...).
- `lib/studio.ts`, `lib/edit-tools.ts`, `lib/audio.ts`, `lib/images.ts` : le contenu de démonstration.
- `lib/video-store.ts` et `lib/image-store.ts` : l'état de la création de vidéos et d'images, gardé dans le navigateur grâce à `lib/creation-store.ts`. `generate` et `generateImages` sont les endroits où brancher un vrai moteur.
- `lib/audio-store.ts`, `lib/audio-engine.ts` et `lib/audio-player.ts` : les créations audio, la fabrication des sons et leur lecture. Un vrai moteur vocal ou de doublage se branche dans `renderAudio`.
- `lib/clip.ts` et `lib/clip-export.ts` : la lecture, la transformation et l'export d'une vidéo importée.
- `app/globals.css` : le thème.

### Tâches de fond (Trigger.dev)

`trigger.config.ts` relie le projet à Trigger.dev ; les tâches sont dans `src/trigger`. Dans un second terminal, à côté de
`npm run dev`, tant que tu crées des vidéos : `npx trigger.dev@latest login` une seule fois,
puis `npx trigger.dev@latest dev`. Node.js 22.22 ou plus récent.

### Seedance (vraies vidéos)

La tâche de fond `src/trigger/generate-video.ts` lance la génération, la suit et efface les images de départ. Elle n'est
jamais relancée automatiquement, pour ne pas payer deux fois. Elle confie ensuite le fichier à `src/trigger/save-video.ts`
(voir « Base et stockage »). `app/api/video` la déclenche et donne la liste des vidéos du compte. Il faut `TRIGGER_SECRET_KEY` dans `.env.local`. Les modèles et
leurs tarifs sont dans `lib/seedance.ts`. Deux façons de payer :

- **Crédits d'un forfait Higgsfield** (modèles « · Higgsfield »), pour un usage personnel : la tâche doit tourner sur
  ce PC, avec `trigger.dev dev`. Aucune clé : `npm install -g @higgsfield/cli`, puis `higgsfield auth login`. Voir `lib/server/higgsfield.ts`.
- **Crédit Vercel AI Gateway**, avec l'AI SDK. Copie `.env.example` sous le nom `.env.local` (jamais envoyé sur GitHub)
  et remplis-le.

### Base et stockage (Railway)

Chaque vraie vidéo a sa ligne dans Postgres (table `videos`, `db/migrations/`) et son fichier dans le stockage d'objets, un
bucket privé. Les liens du fournisseur expirent : `save-video` copie donc le fichier dès qu'il est prêt, en demandant un lien
frais à chaque essai. Si cette copie échoue malgré tout, relance `save-video` dans Trigger.dev avec `{ "video": "<id>" }` :
c'est gratuit. Le navigateur garde une copie de chaque vidéo et se met à jour d'après le compte (`lib/video-store.ts`).

- Remplir `.env.local` : `npx -y @railway/cli@latest login` une seule fois, puis `npm run env:railway`. Ce PC utilise la même
  base et le même stockage que le site publié : une vidéo supprimée ici l'est partout.
- Changer la base : ajoute un fichier numéroté dans `db/migrations/`. Railway l'applique avant chaque mise en ligne
  (`railway.json`) ; à la main, `npm run db:migrate`.
- Trigger.dev, hors de Railway, a besoin des mêmes valeurs que `.env.local` : `DATABASE_URL`, `S3_ENDPOINT`, `S3_REGION`,
  `S3_BUCKET`, `S3_ACCESS_KEY_ID` et `S3_SECRET_ACCESS_KEY`. `trigger.dev dev` les lit dans `.env.local` ; pour une version
  déployée, ajoute-les dans Environment Variables, environnement Production.

### Comptes (Clerk)

Une vraie vidéo demande un compte, et chacun ne récupère que les siennes : `lib/server/video-api.ts` le vérifie dans
chaque route. La démonstration reste ouverte à tous. Pour écrire les deux clés dans `.env.local` :
`npx -y clerk@latest auth login`, `npx -y clerk@latest link --app <identifiant>`, puis `npx -y clerk@latest env pull`.

Chaque compte peut lancer 20 vidéos par 24 heures ; `OPENSTUDIO_QUOTA` change cette limite.

### Site publié

Il ne propose que les modèles de démonstration, mais chacun y retrouve les vraies vidéos de son compte. `OPENSTUDIO_PUBLIC=oui`, suivi d'un nouveau déploiement, y ouvre les vrais
modèles payés par Vercel ; ceux de Higgsfield restent réservés au PC connecté. Avant cela : déploie la tâche avec
`npx trigger.dev@latest deploy`, mets les clés de production chez Trigger.dev et chez l'hébergeur, et vérifie que Clerk est en
« Invite-only » (page Access mode), car le quota vaut par compte.

## Ce qui est enregistré

Les vraies vidéos sont dans le compte. Le reste (démonstrations, images, sons, fichiers importés, réglages) est gardé dans le
navigateur (IndexedDB, `lib/storage.js`), reste propre à chaque appareil et disparaît si on efface les données du site.

`prototype/` garde la toute première maquette en HTML simple, pour référence.
