// Draws a video from its script, its voice and the recording: videos/build/<name>.mp4 and its subtitles (.srt)
//   node videos/render.mjs demo|trailer
//   node videos/render.mjs demo|trailer --stills 1.5,20,42     only those seconds, to look at them before
import { execFileSync, spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildTimeline } from './timeline.mjs'

const { chromium } = createRequire(new URL('../e2e/package.json', import.meta.url))('@playwright/test')
const [name, option, moments] = process.argv.slice(2)
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const BUILD = fileURLToPath(new URL('./build/', import.meta.url))
const FPS = 30
const timeline = buildTimeline(name)

// The page needs its pictures and fonts from the same place
const TYPES = { '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const server = createServer((request, response) => {
  const file = join(ROOT, normalize(new URL(request.url, 'http://localhost').pathname))
  if (!existsSync(file) || !statSync(file).isFile()) return response.writeHead(404).end()
  response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=3600' })
  return createReadStream(file).pipe(response)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))

const openStage = async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('pageerror', (error) => { throw error })
  await page.goto(`http://127.0.0.1:${server.address().port}/videos/stage.html`)
  await page.evaluate((data) => window.prepare(data), timeline)
  return page
}

if (option === '--stills') {
  const browser = await chromium.launch()
  const page = await openStage(browser)
  mkdirSync(join(BUILD, 'stills'), { recursive: true })
  for (const moment of moments.split(',')) {
    await page.evaluate((time) => window.seek(time), Number(moment))
    await page.screenshot({ path: join(BUILD, 'stills', `${name}-${moment}.jpg`), type: 'jpeg', quality: 90 })
  }
  await browser.close()
  server.close()
  process.exit()
}

// ---------- Pictures: each worker draws one part, and equal frames are drawn once ----------
const frames = Math.round(timeline.duration * FPS)
const folder = join(BUILD, `frames-${name}`)
rmSync(folder, { recursive: true, force: true })
mkdirSync(folder, { recursive: true })
const workers = Math.min(4, availableParallelism())
const list = new Array(frames)
await Promise.all(
  Array.from({ length: workers }, async (_, worker) => {
    const browser = await chromium.launch()
    const page = await openStage(browser)
    const first = Math.floor((frames * worker) / workers)
    const last = Math.floor((frames * (worker + 1)) / workers)
    let state
    for (let frame = first; frame < last; frame++) {
      const next = await page.evaluate((time) => window.seek(time), frame / FPS)
      if (next === state) {
        list[frame] = list[frame - 1]
        continue
      }
      state = next
      list[frame] = `${String(frame).padStart(6, '0')}.jpg`
      await page.screenshot({ path: join(folder, list[frame]), type: 'jpeg', quality: 93 })
    }
    await browser.close()
  })
)
server.close()

// ---------- Sound: the music goes down when there is voice ----------
const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
const seconds = timeline.duration.toFixed(3)
const music = join(BUILD, `${name}-music.wav`)
const sound = join(BUILD, `${name}-sound.wav`)
execFileSync('node', [fileURLToPath(new URL('./music.mjs', import.meta.url)), seconds, music, timeline.music])
const voices = timeline.scenes.filter(({ voice }) => voice).map(({ voice }) => voice)
ffmpeg([
  '-i', music, ...voices.flatMap(({ file }) => ['-i', join(BUILD, 'voice', file)]),
  '-filter_complex',
  [
    ...voices.map(({ start }, index) => `[${index + 1}:a]aresample=48000,adelay=${Math.round(start * 1000)}[v${index}]`),
    `${voices.map((_, index) => `[v${index}]`).join('')}amix=inputs=${voices.length}:normalize=0,apad=whole_dur=${seconds},`
      + 'highpass=f=70,loudnorm=I=-16:TP=-2:LRA=8,aresample=48000,aformat=channel_layouts=stereo,asplit[voice][key]',
    `[0:a]aresample=48000,volume=${timeline.music === 'bright' ? -9 : -13}dB[bed]`,
    '[bed][key]sidechaincompress=threshold=0.015:ratio=5:attack=60:release=700[low]',
    '[voice][low]amix=inputs=2:normalize=0:duration=first,volume=3dB,alimiter=limit=0.89:level=false[out]',
  ].join(';'),
  '-map', '[out]', '-t', seconds, sound,
])

// ---------- Subtitles ----------
const stamp = (time) => new Date(Math.round(time * 1000)).toISOString().slice(11, 23).replace('.', ',')
const cues = timeline.scenes.flatMap(({ captions }) => captions)
writeFileSync(
  join(BUILD, `${name}.srt`),
  cues.map(({ start, end, lines }, index) => {
    const limit = cues[index + 1]?.start ?? timeline.duration
    return `${index + 1}\n${stamp(start)} --> ${stamp(Math.min(limit, end + 0.3))}\n${lines.join('\n')}\n`
  }).join('\n')
)

// ---------- Video ----------
const runs = []
for (const file of list) {
  if (runs.at(-1)?.file === file) runs.at(-1).count++
  else runs.push({ file, count: 1 })
}
const order = join(folder, 'list.txt')
writeFileSync(order, `${runs.map(({ file, count }) => `file '${file}'\nduration ${(count / FPS).toFixed(6)}`).join('\n')}\nfile '${runs.at(-1).file}'\n`)
const encoder = spawn('ffmpeg', [
  '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', order, '-i', sound,
  '-vf', `fps=${FPS},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:a', 'aac', '-b:a', '192k', '-t', seconds, '-movflags', '+faststart', '-metadata', `title=${timeline.title}`,
  join(BUILD, `${name}.mp4`),
], { stdio: 'inherit' })
const code = await new Promise((resolve) => encoder.on('close', resolve))
if (code) process.exit(code)
rmSync(folder, { recursive: true })

const clock = (time) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`
console.log(`✅ ${name}.mp4 · ${clock(timeline.duration)} · ${runs.length} pictures of ${frames} frames`)
for (const { start, layout, title } of timeline.scenes) if (layout === 'chapter') console.log(`${clock(start)} ${title.replace('\n', ' ')}`)
