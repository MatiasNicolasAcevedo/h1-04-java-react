// Turns a script, its voice and the recording into what happens at each second
import { existsSync, readFileSync } from 'node:fs'

const BUILD = new URL('./build/', import.meta.url)
const read = (path) => JSON.parse(readFileSync(new URL(path, BUILD)))
const LEAD = 0.5 // seconds of picture before the voice
const SECONDS = { move: 0.55, tap: 0.22 }
const CARDS = { chapter: 2.8 }

// Lines of a subtitle: at most two, as even as possible
const wrap = (text, limit) => {
  if (text.length <= limit) return [text]
  const words = text.split(' ')
  const options = words
    .slice(1)
    .map((_, index) => [words.slice(0, index + 1).join(' '), words.slice(index + 1).join(' ')])
    .filter((lines) => lines.every((line) => line.length <= limit))
    .sort((a, b) => Math.abs(a[0].length - a[1].length) - Math.abs(b[0].length - b[1].length))
  return options[0] ?? null
}
const pack = (parts, limit) =>
  parts.reduce((groups, part) => {
    const joined = groups.length ? `${groups.at(-1)} ${part}` : part
    if (groups.length && wrap(joined, limit)) return [...groups.slice(0, -1), joined]
    return [...groups, part]
  }, [])
const divide = (sentence, limit) => {
  if (wrap(sentence, limit)) return [sentence]
  return pack(sentence.split(/(?<=[,:])\s+/), limit).flatMap((part) => (wrap(part, limit) ? [part] : pack(part.split(' '), limit)))
}

const captions = (scene, voice, start) => {
  const limit = scene.layout === 'phone' ? 34 : 50
  return scene.dialogue.split(/(?<=[.!?:])\s+/).flatMap((sentence, index) => {
    const [from, to] = voice.times[index]
    let done = 0
    const parts = divide(sentence, limit)
    const total = parts.join(' ').length
    return parts.map((part) => {
      const begin = from + ((to - from) * done) / total
      done += part.length + 1
      const end = from + ((to - from) * Math.min(done, total)) / total
      return { start: start + begin, end: start + end, lines: wrap(part, limit) }
    })
  })
}

// Movements last what they last; the holds share the rest of the time of the voice
const place = (events, wanted) => {
  const fixed = events.reduce((sum, event) => sum + (event.type === 'shot' ? (event.ms ?? 0) / 1000 : SECONDS[event.type] ?? 0), 0)
  const weights = events.reduce((sum, event) => sum + (event.type === 'hold' ? event.weight : 0), 0)
  // Between two actions there is always a moment to see the result
  const isResult = (event, index) => event.type === 'shot' && !event.ms && events[index + 1] && events[index + 1].type !== 'hold'
  const looks = events.filter(isResult).length
  const speed = Math.min(1.6, Math.max(1, (fixed + looks * 0.35 + weights * 0.4) / wanted))
  const free = Math.max(0, wanted - fixed / speed)
  const units = weights + looks * 0.6
  const unit = Math.max(0.3, free / units)
  let clock = 0
  const placed = events.map((event, index) => {
    const start = clock
    if (event.type === 'hold') clock += event.weight * unit
    else if (event.type === 'shot') clock += event.ms ? event.ms / 1000 / speed : isResult(event, index) ? 0.6 * unit : 0
    else clock += SECONDS[event.type] / speed
    return { ...event, start, end: clock }
  })
  return { events: placed, duration: clock }
}

export const buildTimeline = (name) => {
  const script = JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url)))
  const { scenes: recorded, LAPTOP, PHONE } = read('capture/capture.json')
  const voices = existsSync(new URL(`voice/${name}.json`, BUILD)) ? read(`voice/${name}.json`) : {}
  let clock = 0
  const scenes = script.scenes.map((scene) => {
    const voice = voices[scene.id]
    if (scene.dialogue && !voice) throw new Error(`${scene.id} has no voice: run node videos/voice.mjs ${name}`)
    const wanted = voice ? LEAD + voice.duration + (scene.pause ?? 0.45) : CARDS[scene.layout]
    const { events = [], duration = wanted } = scene.capture ? place(recorded[scene.capture].events, wanted) : {}
    const start = clock
    clock += Math.max(wanted, duration)
    return {
      ...scene, start, end: clock, events,
      voice: voice && { file: voice.file, start: start + LEAD, duration: voice.duration },
      captions: voice ? captions(scene, voice, start + LEAD) : [],
    }
  })
  return { ...script, scenes, duration: clock, viewports: { laptop: LAPTOP, phone: PHONE } }
}
