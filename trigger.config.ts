import { defineConfig } from "@trigger.dev/sdk"

// Trigger.dev exécute les tâches de fond d’OpenStudio, hors du site. Les tâches sont dans src/trigger.
export default defineConfig({
  project: "proj_ycfyntgoqctgabjbubuv",
  dirs: ["./src/trigger"],
  // Durée maximale d’une tâche, en secondes.
  maxDuration: 300,
  retries: {
    // generate-video, qui paie, n’est jamais relancée : elle le précise elle-même.
    enabledInDev: true,
    default: { maxAttempts: 3, minTimeoutInMs: 1000, maxTimeoutInMs: 10_000, factor: 2, randomize: true },
  },
})
