// The voice of a video: one WAV for each scene, and when each of its sentences starts and ends.
//   node videos/voice.mjs demo|trailer                      Kokoro: free, on this computer (videos/README.md)
//   node videos/voice.mjs demo|trailer --elevenlabs         ElevenLabs, with ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID
// A scene whose text and voice did not change is not made again.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const [name, option] = process.argv.slice(2)
const script = JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url)))
const folder = new URL('./build/voice/', import.meta.url)
mkdirSync(folder, { recursive: true })

const RATE = 44100
const PAUSE = 0.35 // seconds between two sentences of Kokoro
const required = (variable) => {
  if (!process.env[variable]) throw new Error(`${variable} is missing. See videos/README.md`)
  return process.env[variable]
}
export const sentences = (text) => text.split(/(?<=[.!?:])\s+/)

const wav = (samples) => {
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + samples.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(RATE, 24)
  header.writeUInt32LE(RATE * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(samples.length, 40)
  return Buffer.concat([header, samples])
}
// Any audio, as mono samples of 16 bits, without the silence around it
const decode = (input, trim) =>
  execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', 'pipe:0', ...(trim ? ['-af', 'silenceremove=1:0.03:-55dB,areverse,silenceremove=1:0.06:-55dB,areverse'] : []),
      '-f', 's16le', '-ac', '1', '-ar', String(RATE), 'pipe:1'],
    { input, maxBuffer: 2 ** 28 }
  )

const kokoro = {
  id: 'kokoro-dora',
  make(text) {
    const files = sentences(text).map((sentence, index) => ({ text: sentence, file: new URL(`sentence-${index}.wav`, folder).pathname }))
    execFileSync(process.env.PYTHON ?? 'python3', [new URL('./kokoro_voice.py', import.meta.url).pathname], {
      input: JSON.stringify(files),
      stdio: ['pipe', 'ignore', 'inherit'],
    })
    const parts = []
    let clock = 0
    const times = files.map(({ file }) => {
      const samples = decode(readFileSync(file), true)
      const start = clock
      const end = start + samples.length / 2 / RATE
      clock = end + PAUSE
      parts.push(samples, Buffer.alloc(Math.round(PAUSE * RATE) * 2))
      return [start, end]
    })
    parts.pop()
    return { samples: Buffer.concat(parts), times }
  },
}

const elevenLabs = {
  id: `elevenlabs-${process.env.ELEVENLABS_VOICE_ID}`,
  async make(text) {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${required('ELEVENLABS_VOICE_ID')}/with-timestamps`, {
      method: 'POST',
      headers: { 'xi-api-key': required('ELEVENLABS_API_KEY'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: 'eleven_turbo_v2_5', language_code: 'es' }),
    })
    if (!response.ok) throw new Error(`ElevenLabs: ${response.status} ${(await response.json())?.detail?.status ?? ''}`)
    const { audio_base64: audio, alignment } = await response.json()
    let from = 0
    const times = sentences(text).map((sentence) => {
      const start = text.indexOf(sentence, from)
      from = start + sentence.length
      return [alignment.character_start_times_seconds[start], alignment.character_end_times_seconds[from - 1]]
    })
    return { samples: decode(Buffer.from(audio, 'base64')), times }
  },
}

const engine = option === '--elevenlabs' ? elevenLabs : kokoro
const voice = {}
for (const scene of script.scenes.filter(({ dialogue }) => dialogue)) {
  const text = scene.say ?? scene.dialogue
  if (sentences(text).length !== sentences(scene.dialogue).length) throw new Error(`${scene.id}: say and dialogue have different sentences`)
  const key = createHash('sha256').update(`${engine.id} ${text}`).digest('hex').slice(0, 12)
  const audio = new URL(`${key}.wav`, folder)
  const data = new URL(`${key}.json`, folder)
  if (!existsSync(audio) || !existsSync(data)) {
    const { samples, times } = await engine.make(text)
    writeFileSync(audio, wav(samples))
    writeFileSync(data, JSON.stringify({ duration: samples.length / 2 / RATE, times }))
  }
  voice[scene.id] = { file: `${key}.wav`, ...JSON.parse(readFileSync(data)) }
}
writeFileSync(new URL(`${name}.json`, folder), JSON.stringify(voice, null, 1))
const total = Object.values(voice).reduce((sum, { duration }) => sum + duration, 0)
console.log(`✅ ${Object.keys(voice).length} scenes, ${total.toFixed(1)} s of voice`)
