import { voiceById } from "./audio"
import type { AudioItem } from "./audio-store"
import { notify } from "./notice"

// Fabrication des sons dans le navigateur, sans serveur.

const SOURCE_RATE = 24_000
const EFFECTS_RATE = 32_000
const EFFECTS_SECONDS = 10
const MAX_MINUTES = 3
const MAX_MEGABYTES = 200

// Fichier WAV mono, 16 bits.
function toWav(samples: Float32Array, rate: number): Blob {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const text = (at: number, value: string) =>
    [...value].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)))
  text(0, "RIFF")
  view.setUint32(4, 36 + samples.length * 2, true)
  text(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, "data")
  view.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true))
  return new Blob([view], { type: "audio/wav" })
}

async function decode(file: Blob): Promise<AudioBuffer> {
  return new OfflineAudioContext(1, 1, SOURCE_RATE).decodeAudioData(await file.arrayBuffer())
}

// Extrait le son d’un fichier audio ou vidéo. La vidéo elle-même n’est pas gardée, pour ménager le stockage.
export async function readSource(file: File): Promise<{ file: Blob; duration: number } | null> {
  if (file.size > MAX_MEGABYTES * 1024 * 1024) {
    notify(`Fichier trop lourd : ${MAX_MEGABYTES} Mo au maximum`)
    return null
  }
  try {
    const sound = await decode(file)
    if (sound.duration > MAX_MINUTES * 60) {
      notify(`Fichier trop long : ${MAX_MINUTES} minutes au maximum`)
      return null
    }
    const mono = new Float32Array(sound.length)
    for (let channel = 0; channel < sound.numberOfChannels; channel++) {
      sound.getChannelData(channel).forEach((sample, i) => (mono[i] += sample / sound.numberOfChannels))
    }
    return { file: toWav(mono, SOURCE_RATE), duration: sound.duration }
  } catch {
    notify("Aucun son lisible dans ce fichier : essaie un MP4, un MP3 ou un WAV")
    return null
  }
}

// Allonge un son sans changer sa hauteur : des tranches sont recopiées en se chevauchant, chacune décalée
// à l’endroit où elle prolonge le mieux la précédente.
function stretch(input: Float32Array, factor: number): Float32Array {
  const hop = 512
  const search = 240
  const output = new Float32Array(Math.ceil(input.length * factor) + hop * 2)
  let previous = 0
  for (let at = 0; at + hop * 2 <= output.length; at += hop) {
    const target = Math.round(at / factor)
    let start = target
    if (at > 0) {
      let best = -Infinity
      for (let shift = -search; shift <= search; shift += 2) {
        const candidate = target + shift
        if (candidate < 0) continue
        let likeness = 0
        for (let i = 0; i < hop; i += 4) {
          likeness += (input[previous + hop + i] ?? 0) * (input[candidate + i] ?? 0)
        }
        if (likeness > best) {
          best = likeness
          start = candidate
        }
      }
    }
    for (let i = 0; i < hop * 2; i++) {
      // La première tranche n’a pas de voisine avant elle : elle commence à plein volume.
      const weight = at === 0 && i < hop ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * i) / hop)
      output[at + i] += (input[start + i] ?? 0) * weight
    }
    previous = start
  }
  return output
}

// Change la hauteur d’une voix en gardant sa durée et ses pauses.
function shiftPitch(input: Float32Array, semitones: number): Float32Array {
  const factor = 2 ** (semitones / 12)
  const longer = stretch(input, factor)
  return Float32Array.from(input, (_, i) => {
    const position = i * factor
    const index = Math.floor(position)
    const next = longer[index + 1] ?? 0
    return longer[index] + (next - longer[index]) * (position - index)
  })
}

// Bruit blanc de quelques secondes, à passer en boucle dans un filtre.
function noise(context: BaseAudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const node = context.createBufferSource()
  node.buffer = buffer
  node.loop = true
  return node
}

function filtered(context: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 0.7) {
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = frequency
  filter.Q.value = q
  const volume = context.createGain()
  const source = noise(context)
  source.connect(filter).connect(volume)
  source.start()
  return { filter, volume: volume.gain, output: volume }
}

type Player = (context: OfflineAudioContext, out: AudioNode, seconds: number) => void

const PLAYERS: Record<string, Player> = {
  Vagues(context, out, seconds) {
    const { volume, output } = filtered(context, "lowpass", 650)
    volume.setValueAtTime(0.12, 0)
    for (let at = 0; at < seconds; at += 5) {
      volume.linearRampToValueAtTime(0.75, at + 2)
      volume.linearRampToValueAtTime(0.12, at + 5)
    }
    output.connect(out)
  },
  Vent(context, out) {
    const { filter, volume, output } = filtered(context, "bandpass", 420, 1.4)
    volume.value = 0.6
    const wobble = context.createOscillator()
    wobble.frequency.value = 0.17
    const depth = context.createGain()
    depth.gain.value = 220
    wobble.connect(depth).connect(filter.frequency)
    wobble.start()
    output.connect(out)
  },
  Pluie(context, out) {
    const { volume, output } = filtered(context, "highpass", 2600)
    volume.value = 0.11
    output.connect(out)
  },
  Pas(context, out, seconds) {
    const { volume, output } = filtered(context, "lowpass", 900)
    volume.setValueAtTime(0, 0)
    for (let at = 0.3, left = true; at < seconds - 0.2; at += 0.58, left = !left) {
      volume.setValueAtTime(0, at)
      volume.linearRampToValueAtTime(left ? 0.9 : 0.7, at + 0.008)
      volume.exponentialRampToValueAtTime(0.001, at + 0.13)
    }
    output.connect(out)
  },
  Musique(context, out, seconds) {
    // La mineur, fa, do, sol.
    const chords = [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [196, 261.63, 329.63],
      [196, 246.94, 293.66],
    ]
    for (let at = 0, i = 0; at < seconds; at += 2.5, i++) {
      for (const frequency of chords[i % chords.length]) {
        const note = context.createOscillator()
        note.type = "triangle"
        note.frequency.value = frequency
        const volume = context.createGain()
        volume.gain.setValueAtTime(0, at)
        volume.gain.linearRampToValueAtTime(0.09, at + 0.5)
        volume.gain.linearRampToValueAtTime(0, at + 2.9)
        note.connect(volume).connect(out)
        note.start(at)
        note.stop(at + 3)
      }
    }
  },
}

// Ambiance de 10 secondes, ou aussi longue que le son importé, qu’elle accompagne.
async function mixEffects(item: AudioItem, source?: Blob): Promise<Blob> {
  const original = source ? await decode(source) : null
  const seconds = original ? Math.max(1, original.duration) : EFFECTS_SECONDS
  const context = new OfflineAudioContext(1, Math.ceil(seconds * EFFECTS_RATE), EFFECTS_RATE)
  const master = context.createGain()
  const fade = Math.min(0.4, seconds / 4)
  master.gain.setValueAtTime(0, 0)
  master.gain.linearRampToValueAtTime(1, fade)
  master.gain.setValueAtTime(1, seconds - fade)
  master.gain.linearRampToValueAtTime(0, seconds)
  master.connect(context.destination)
  for (const name of [...item.sounds, ...(item.music ? ["Musique"] : [])])
    PLAYERS[name]?.(context, master, seconds)
  if (original) {
    const node = context.createBufferSource()
    node.buffer = original
    node.connect(context.destination)
    node.start()
  }
  const samples = (await context.startRendering()).getChannelData(0)
  const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0)
  return toWav(peak > 0.9 ? samples.map((sample) => (sample * 0.9) / peak) : samples, EFFECTS_RATE)
}

// Le fichier son d’une création. C’est ici qu’un vrai moteur se brancherait.
// La lecture de texte n’en a pas : le navigateur la dit directement, voir audio-player.ts.
export async function renderAudio(item: AudioItem, source?: Blob): Promise<Blob> {
  if (item.mode === "effects") return mixEffects(item, source)
  if (!source) throw new Error("son importé introuvable")
  if (item.mode === "voice") {
    const samples = (await decode(source)).getChannelData(0)
    return toWav(shiftPitch(samples, voiceById(item.voice).shift), SOURCE_RATE)
  }
  // Doublage : la traduction n’existe pas encore, on garde le son d’origine.
  return source
}
