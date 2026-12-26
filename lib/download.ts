const fileName = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-+|-+$/g, "") || "creation"

// Enregistre un fichier dans les téléchargements, nommé d’après la création.
export function saveFile(blob: Blob, title: string, extension: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `openstudio-${fileName(title)}.${extension}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
