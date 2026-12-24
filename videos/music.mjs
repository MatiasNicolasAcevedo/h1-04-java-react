// Background music, made from scratch, so nobody can claim it on YouTube. Adapted from the one of DevNotes.
//   node videos/music.mjs <seconds> <file.wav> calm|bright
import { writeFileSync } from 'node:fs'

const [seconds, file, mood] = process.argv.slice(2)
const DURATION = Number(seconds)
const BRIGHT = mood === 'bright'
const RATE = 44100
const N = Math.ceil(RATE * DURATION)
const TAU = Math.PI * 2
const BEAT = 60 / (BRIGHT ? 112 : 88)
const BAR = BEAT * 4
const dry = [new Float32Array(N), new Float32Array(N)]
const wet = [new Float32Array(N), new Float32Array(N)]

let seed = 1337
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
const add = ([left, right], i, value, pan = 0) => {
  if (i < 0 || i >= N) return
  left[i] += value * (1 - Math.max(0, pan))
  right[i] += value * (1 + Math.min(0, pan))
}
const smooth = (cutoff) => 1 - Math.exp((-TAU * cutoff) / RATE)
const saw = (phase) => 2 * (phase - Math.floor(phase)) - 1

const pad = (time, length, notes, volume) => {
  const from = Math.round(time * RATE)
  const count = Math.round((length + 1.4) * RATE)
  for (const [index, note] of notes.entries()) {
    for (const voice of [-1, 1]) {
      let phase = random()
      let a = 0
      let b = 0
      for (let i = 0; i < count; i++) {
        const t = i / RATE
        phase += (note * (1 + voice * 0.004)) / RATE
        const cutoff = 520 + 800 * Math.sin(Math.min(1, t / length) * Math.PI)
        a += smooth(cutoff) * (saw(phase) - a)
        b += smooth(cutoff * 1.3) * (a - b)
        add(dry, from + i, b * volume * Math.min(1, t / 0.9) * Math.min(1, (count - i) / (1.4 * RATE)), voice * 0.55 + (index % 2 ? 0.1 : -0.1))
      }
    }
  }
}
const bass = (time, note, length, volume) => {
  const count = Math.round((length + 0.3) * RATE)
  for (let i = 0; i < count; i++) {
    const t = i / RATE
    const wave = Math.sin(TAU * note * t) + 0.18 * Math.sin(TAU * note * 2 * t)
    add(dry, Math.round(time * RATE) + i, wave * volume * Math.min(1, t / 0.05) * Math.min(1, (count - i) / (0.3 * RATE)))
  }
}
// A soft bell, between a kalimba and a music box
const bell = (time, note, volume, pan) => {
  for (let i = 0; i < 1.3 * RATE; i++) {
    const t = i / RATE
    const wave = Math.sin(TAU * note * t) + 0.35 * Math.sin(TAU * note * 3.01 * t) * Math.exp(-t * 9)
    add(wet, Math.round(time * RATE) + i, wave * volume * Math.min(1, t / 0.004) * Math.exp(-t * 4.4), pan)
  }
}
const kick = (time, volume) => {
  let phase = 0
  for (let i = 0; i < 0.35 * RATE; i++) {
    const t = i / RATE
    phase += (TAU * (48 + 60 * Math.exp(-t * 25))) / RATE
    add(dry, Math.round(time * RATE) + i, Math.sin(phase) * Math.exp(-t * 11) * volume)
  }
}
const shaker = (time, volume, pan) => {
  let low = 0
  for (let i = 0; i < 0.09 * RATE; i++) {
    const t = i / RATE
    const noise = random() * 2 - 1
    low += 0.3 * (noise - low)
    add(dry, Math.round(time * RATE) + i, (noise - low) * volume * Math.min(1, t / 0.012) * Math.exp(-t * 45), pan)
  }
}

// C, G, A minor and F
const CHORDS = [
  { root: 65.41, notes: [196, 261.63, 329.63, 392] },
  { root: 49, notes: [196, 246.94, 293.66, 392] },
  { root: 55, notes: [220, 261.63, 329.63, 440] },
  { root: 43.65, notes: [174.61, 220, 261.63, 349.23] },
]
const PATTERN = [0, 2, 1, 3, 2, 1, 3, 2]
// Groups of bars: 0 only the chords, 1 with half of the bells, 2 with all of them and a pulse
const SECTIONS = BRIGHT ? [1, 2, 2, 2, 2, 2] : [0, 1, 2, 1, 1, 2]
const GROUP = BRIGHT ? 2 : 8
for (let bar = 0; bar * BAR < DURATION; bar++) {
  const time = bar * BAR
  const { root, notes } = CHORDS[bar % 4]
  const group = Math.floor(bar / GROUP)
  const section = BRIGHT ? SECTIONS[Math.min(group, SECTIONS.length - 1)] : SECTIONS[group % SECTIONS.length]
  pad(time, BAR, notes.slice(0, 3), 0.024)
  bass(time, root, BAR - 0.1, 0.15)
  for (let k = 0; k < 8 && section; k++) {
    if (section === 1 && k % 2) continue
    bell(time + (k * BEAT) / 2, notes[PATTERN[k]] * 2, k ? 0.05 : 0.065, k % 2 ? 0.45 : -0.45)
  }
  if (section === 2) {
    for (const beat of BRIGHT ? [0, 1, 2, 3] : [0, 2]) kick(time + beat * BEAT, BRIGHT ? 0.24 : 0.18)
    for (let beat = 0; beat < 4; beat++) shaker(time + (beat + 0.5) * BEAT, BRIGHT ? 0.05 : 0.03, beat % 2 ? 0.25 : -0.25)
  }
}

// The bells echo from one side to the other
const delay = Math.round(BEAT * 0.75 * RATE)
for (let i = delay; i < N; i++) {
  wet[0][i] += 0.36 * wet[1][i - delay]
  wet[1][i] += 0.36 * wet[0][i - delay]
}

let peak = 0
const out = [0, 1].map((side) => {
  const samples = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const t = i / RATE
    const fade = Math.min(1, t / (BRIGHT ? 0.4 : 2)) * Math.min(1, Math.max(0, (DURATION - t) / 3))
    samples[i] = Math.tanh((dry[side][i] + wet[side][i]) * 1.1) * fade
    peak = Math.max(peak, Math.abs(samples[i]))
  }
  return samples
})
const data = Buffer.alloc(44 + N * 4)
data.write('RIFF', 0)
data.writeUInt32LE(36 + N * 4, 4)
data.write('WAVEfmt ', 8)
data.writeUInt32LE(16, 16)
data.writeUInt16LE(1, 20)
data.writeUInt16LE(2, 22)
data.writeUInt32LE(RATE, 24)
data.writeUInt32LE(RATE * 4, 28)
data.writeUInt16LE(4, 32)
data.writeUInt16LE(16, 34)
data.write('data', 36)
data.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  for (const side of [0, 1]) data.writeInt16LE(Math.round((out[side][i] / peak) * 0.5 * 32767), 44 + i * 4 + side * 2)
}
writeFileSync(file, data)
