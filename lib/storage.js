// Enregistrement du travail dans le navigateur (IndexedDB) : rien n'est envoyé sur un serveur.
// « etat » contient un seul objet avec les plans, les images et les réglages ; « videos » contient les fichiers importés.
const result = (r) =>
  new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
const done = (tx) =>
  new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });

// Chaque version de l'application a sa base, désignée par son nom.
export function createStorage(name) {
  // La connexion reste ouverte : à la fermeture de la page, l'écriture peut ainsi partir aussitôt.
  let db = null;
  const open = () => {
    if (!db) {
      db = new Promise((resolve, reject) => {
        const r = indexedDB.open(name, 1);
        r.onupgradeneeded = () => {
          r.result.createObjectStore('etat');
          r.result.createObjectStore('videos');
        };
        r.onsuccess = () => {
          r.result.onclose = () => (db = null);
          r.result.onversionchange = () => {
            r.result.close();
            db = null;
          };
          resolve(r.result);
        };
        r.onerror = () => reject(r.error);
      });
      db.catch(() => (db = null));
    }
    return db;
  };

  // Renvoie { data, videos } ; data est absent à la première visite.
  async function loadWork() {
    const tx = (await open()).transaction(['etat', 'videos']);
    const [data, keys, files] = await Promise.all([
      result(tx.objectStore('etat').get('travail')),
      result(tx.objectStore('videos').getAllKeys()),
      result(tx.objectStore('videos').getAll())
    ]);
    return { data, videos: Object.fromEntries(keys.map((k, i) => [k, files[i]])) };
  }

  // videos : { clé: fichier } pour tous les plans encore présents. Les fichiers devenus inutiles sont effacés.
  // Le travail est écrit d'abord : une vidéo trop lourde n'empêche pas de garder le reste.
  async function saveWork(data, videos) {
    const base = await open();
    const state = base.transaction('etat', 'readwrite');
    state.objectStore('etat').put(data, 'travail');
    if (state.commit) state.commit();
    await done(state);
    const tx = base.transaction('videos', 'readwrite'),
      store = tx.objectStore('videos'),
      end = done(tx);
    const keys = await result(store.getAllKeys());
    keys.filter((k) => !(k in videos)).forEach((k) => store.delete(k));
    Object.keys(videos)
      .filter((k) => !keys.includes(k))
      .forEach((k) => store.put(videos[k], k));
    await end;
  }

  return { loadWork, saveWork };
}

// Première version, sous /ancien.
export const { loadWork, saveWork } = createStorage('openstudio');
