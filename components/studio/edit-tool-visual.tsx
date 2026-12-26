import { useId } from "react"

const DAY = {
  sky: ["#7cc4d8", "#f3dcb0"],
  light: "#fff3cf",
  far: "#d99a62",
  near: "#a9643c",
  boat: "#2b2330",
}
const NIGHT = {
  sky: ["#12163a", "#7a4a78"],
  light: "#f1ecff",
  far: "#4a3560",
  near: "#251d3c",
  boat: "#0c0b18",
}

// Paysage dessiné en SVG : un ciel, un astre, deux dunes et une silhouette.
export function Scene({
  palette = DAY,
  moon = false,
  subjectOnly = false,
}: {
  palette?: typeof DAY
  moon?: boolean
  subjectOnly?: boolean
}) {
  const sky = useId()
  return (
    <g>
      {subjectOnly ? null : (
        <>
          <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={palette.sky[0]} />
            <stop offset="1" stopColor={palette.sky[1]} />
          </linearGradient>
          <rect width="640" height="360" fill={`url(#${sky})`} />
          {moon ? (
            <path d="M478 62a40 40 0 1 0 34 58 33 33 0 0 1-34-58Z" fill={palette.light} />
          ) : (
            <circle cx="478" cy="98" r="38" fill={palette.light} />
          )}
          <path d="M0 232c110-52 220-46 330-8s210 34 310-14v150H0Z" fill={palette.far} />
          <path d="M0 292c150-34 270 6 390 0s180-32 250-26v94H0Z" fill={palette.near} />
        </>
      )}
      <g fill={palette.boat}>
        <circle cx="236" cy="176" r="15" />
        <path d="M218 198q18-10 36 0l12 84h-60Z" />
      </g>
      <path d="M222 197q14 10 32 2l38 14-38-2q-18 6-34-4Z" fill="#d1fe17" />
    </g>
  )
}

const LIME = "#d1fe17"

// Moitié gauche : avant. Moitié droite : après.
function Split({ before, after }: { before: React.ReactNode; after: React.ReactNode }) {
  const clip = useId()
  return (
    <>
      {before}
      <clipPath id={clip}>
        <rect x="236" width="404" height="360" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>{after}</g>
      <path d="M236 0v360" stroke="#fff" strokeWidth="3" />
      <circle cx="236" cy="320" r="15" fill="#fff" />
      <path
        d="m231 315-5 5 5 5M241 315l5 5-5 5"
        stroke="#0b0d0e"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  )
}

function Checkerboard() {
  const id = useId()
  return (
    <>
      <pattern id={id} width="32" height="32" patternUnits="userSpaceOnUse">
        <rect width="32" height="32" fill="#1b1d20" />
        <path d="M0 0h16v16H0zM16 16h16v16H16z" fill="#2a2d31" />
      </pattern>
      <rect width="640" height="360" fill={`url(#${id})`} />
    </>
  )
}

function Blurred({ children }: { children: React.ReactNode }) {
  const id = useId()
  return (
    <>
      <filter id={id} x="0" y="0" width="1" height="1">
        <feGaussianBlur stdDeviation="7" />
      </filter>
      {/* Légèrement agrandi : le flou des bords reste hors du cadre. */}
      <g filter={`url(#${id})`} transform="translate(-26 -14) scale(1.08)">
        {children}
      </g>
    </>
  )
}

const VISUALS: Record<string, () => React.ReactNode> = {
  retouch: () => (
    <>
      <Scene moon />
      <rect
        x="424"
        y="44"
        width="108"
        height="108"
        rx="14"
        fill="none"
        stroke={LIME}
        strokeWidth="3"
        strokeDasharray="9 7"
      />
    </>
  ),
  extend: () => (
    <>
      <rect width="640" height="360" fill="#141618" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${24 + i * 149} 139) scale(.225)`} opacity={i > 1 ? 0.55 : 1}>
          <Scene />
        </g>
      ))}
      <rect
        x="326"
        y="118"
        width="288"
        height="124"
        rx="10"
        fill="none"
        stroke={LIME}
        strokeWidth="3"
        strokeDasharray="9 7"
      />
      <path d="M24 254h274" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M320 254h298" stroke={LIME} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  reframe: () => (
    <>
      <Scene />
      <path d="M0 0h640v360H0ZM140 12v336h189V12Z" fill="#08090b" fillOpacity=".68" fillRule="evenodd" />
      <rect x="140" y="12" width="189" height="336" rx="10" fill="none" stroke={LIME} strokeWidth="3" />
    </>
  ),
  relight: () => <Split before={<Scene />} after={<Scene palette={NIGHT} moon />} />,
  cutout: () => (
    <>
      <Checkerboard />
      <Scene subjectOnly palette={{ ...DAY, boat: "#f3dcb0" }} />
    </>
  ),
  smooth: () => (
    <>
      <Scene />
      {[1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${i * 62} 0)`} opacity={0.6 - i * 0.12}>
          <Scene subjectOnly />
        </g>
      ))}
      <path d="M236 316h262" stroke={LIME} strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
    </>
  ),
  enhance: () => (
    <Split
      before={
        <Blurred>
          <Scene />
        </Blurred>
      }
      after={<Scene />}
    />
  ),
}

export function EditToolVisual({ tool }: { tool: string }) {
  const Visual = VISUALS[tool]
  return (
    <svg viewBox="0 0 640 360" aria-hidden="true" className="block aspect-video w-full rounded-2xl">
      <Visual />
    </svg>
  )
}
