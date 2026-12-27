import { logger, task } from "@trigger.dev/sdk"

// Tâche d’essai : elle vérifie que Trigger.dev est bien relié au projet.
export const helloWorld = task({
  id: "hello-world",
  run: async ({ name = "OpenStudio" }: { name?: string }) => {
    logger.info(`Bonjour ${name} !`)
    return { message: `Bonjour ${name} !`, at: new Date().toISOString() }
  },
})
