// Présentation d'un outil : un visuel, un titre, une phrase, et au besoin des réglages.
export function Explainer({
  visual,
  title,
  description,
  children,
}: {
  visual: React.ReactNode
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto flex max-w-180 flex-col items-center py-4 text-center lg:pt-6">
      {visual}
      <h1 className="title-caps mt-6 text-2xl tracking-tight text-balance sm:text-[32px] sm:leading-tight">
        {title}
      </h1>
      <p className="text-muted-foreground mt-2 max-w-140 text-[15px] text-pretty">{description}</p>
      {children}
    </div>
  )
}
