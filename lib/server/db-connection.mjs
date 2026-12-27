// Réglages de connexion à Postgres, communs au site, aux tâches de fond et à scripts/db-migrate.mjs.

/** @param {string} connectionString */
export function connectionFor(connectionString) {
  const { hostname } = new URL(connectionString)
  // Le réseau privé de Railway n’a pas besoin de chiffrement. Depuis l’extérieur, la connexion est chiffrée, mais
  // Postgres y présente un certificat fait par lui-même, qu’aucune autorité ne peut confirmer.
  const local = hostname.endsWith(".railway.internal") || hostname === "localhost"
  return {
    connectionString,
    ssl: local ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 15_000,
  }
}
