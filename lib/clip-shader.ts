// Couleurs et netteté calculées par la carte graphique (WebGL), assez vite pour suivre une vidéo.

// Une correction de couleur : 3 lignes de 4 nombres (rouge, vert, bleu, décalage).
export type ColorMatrix = number[]

const mix = (a: ColorMatrix, b: ColorMatrix): ColorMatrix =>
  // a est appliquée après b.
  [0, 1, 2].flatMap((row) =>
    [0, 1, 2, 3].map(
      (column) =>
        [0, 1, 2].reduce((sum, i) => sum + a[row * 4 + i] * b[i * 4 + column], 0) +
        (column === 3 ? a[row * 4 + 3] : 0)
    )
  )

const NEUTRAL: ColorMatrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
const GRAY = [0.213, 0.715, 0.072]
const SEPIA = [0.393, 0.769, 0.189, 0.349, 0.686, 0.168, 0.272, 0.534, 0.131]

// Même définition que les filtres CSS du même nom. 1 : inchangé, sauf sepia (0).
export function colors({ sepia = 0, saturate = 1, contrast = 1, brightness = 1 }): ColorMatrix {
  const build = (cell: (row: number, column: number) => number, offset = 0) =>
    [0, 1, 2].flatMap((row) => [...[0, 1, 2].map((column) => cell(row, column)), offset])
  const same = (row: number, column: number) => (row === column ? 1 : 0)
  return [
    build((row, column) => same(row, column) * (1 - sepia) + SEPIA[row * 3 + column] * sepia),
    build((row, column) => same(row, column) * saturate + GRAY[column] * (1 - saturate)),
    build((row, column) => same(row, column) * contrast, (1 - contrast) / 2),
    build((row, column) => same(row, column) * brightness),
  ].reduce((result, step) => mix(step, result), NEUTRAL)
}

const VERTEX = `
attribute vec2 corner;
uniform vec4 crop;
varying vec2 at;
void main() {
  at = crop.xy + vec2(corner.x, 1.0 - corner.y) * crop.zw;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `
precision mediump float;
varying highp vec2 at;
uniform sampler2D image;
uniform highp vec2 pixel;
uniform float sharpness;
uniform vec4 red, green, blue;
void main() {
  vec3 color = texture2D(image, at).rgb;
  if (sharpness > 0.0) {
    vec3 around = texture2D(image, at + vec2(pixel.x, 0.0)).rgb + texture2D(image, at - vec2(pixel.x, 0.0)).rgb
      + texture2D(image, at + vec2(0.0, pixel.y)).rgb + texture2D(image, at - vec2(0.0, pixel.y)).rgb;
    color = clamp(color + sharpness * (4.0 * color - around), 0.0, 1.0);
  }
  vec4 value = vec4(color, 1.0);
  gl_FragColor = vec4(dot(red, value), dot(green, value), dot(blue, value), 1.0);
}`

function start() {
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const place = (name: string) => gl.getUniformLocation(program, name)
  const places = {
    crop: place("crop"),
    pixel: place("pixel"),
    sharpness: place("sharpness"),
    rows: [place("red"), place("green"), place("blue")],
  }
  return { canvas, gl, places }
}

let engine: ReturnType<typeof start> | undefined

// Renvoie l’image corrigée, à recopier aussitôt, ou null si la carte graphique n’est pas disponible.
export function shade(
  video: HTMLVideoElement,
  crop: { x: number; y: number; width: number; height: number },
  size: { width: number; height: number },
  { matrix = NEUTRAL, sharpness = 0 }: { matrix?: ColorMatrix; sharpness?: number }
): HTMLCanvasElement | null {
  // Le navigateur peut reprendre la carte graphique, après une mise en veille par exemple.
  if (engine?.gl.isContextLost()) engine = undefined
  engine ??= start()
  if (!engine) return null
  const { canvas, gl, places } = engine
  if (canvas.width !== size.width || canvas.height !== size.height) {
    canvas.width = size.width
    canvas.height = size.height
  }
  gl.viewport(0, 0, size.width, size.height)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
  const area = [
    crop.x / video.videoWidth,
    crop.y / video.videoHeight,
    crop.width / video.videoWidth,
    crop.height / video.videoHeight,
  ]
  gl.uniform4fv(places.crop, area)
  gl.uniform2f(places.pixel, area[2] / size.width, area[3] / size.height)
  gl.uniform1f(places.sharpness, sharpness)
  places.rows.forEach((row, i) => gl.uniform4fv(row, matrix.slice(i * 4, i * 4 + 4)))
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  return canvas
}
