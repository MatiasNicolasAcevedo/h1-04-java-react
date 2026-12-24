// Writes the scripts as a document to read, with the real times: videos/GUION.md
//   node videos/guion.mjs
import { writeFileSync } from 'node:fs'
import { buildTimeline } from './timeline.mjs'

const clock = (time) => `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`
const PLACES = { laptop: 'Computadora', split: 'Computadora', phone: 'Celular', devices: 'Computadora y celular', chapter: 'Placa', logo: 'Placa', words: 'Placa', end: 'Placa de cierre' }
const section = (name) => {
  const { title, duration, scenes } = buildTimeline(name)
  const rows = scenes.map(({ start, layout, label, title: heading, words, subtitle, dialogue }) => {
    const onScreen = [label, words?.join(' ') ?? heading?.replaceAll('\n', ' '), layout !== 'end' && subtitle].filter(Boolean).join(' · ')
    return `| ${clock(start)} | ${PLACES[layout]} | ${onScreen} | ${dialogue ?? '(solo música)'} |`
  })
  return `## ${title} (${clock(duration)})\n\n| Minuto | Se ve en | Texto en pantalla | Voz |\n|---|---|---|---|\n${rows.join('\n')}\n`
}
writeFileSync(
  new URL('./GUION.md', import.meta.url),
  `# Guiones\n\n_Generado con \`node videos/guion.mjs\`: no se edita a mano. Los textos se cambian en \`trailer.json\` y \`demo.json\`._\n\n${section('trailer')}\n${section('demo')}`
)
console.log('✅ videos/GUION.md')
