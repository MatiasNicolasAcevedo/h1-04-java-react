// Draws the YouTube thumbnails (1280 × 720): videos/youtube/<name>.jpg
//   node videos/thumbnails.mjs
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../e2e/package.json', import.meta.url))('@playwright/test')
const file = (path, type) => `data:${type};base64,${readFileSync(new URL(path, import.meta.url)).toString('base64')}`
const font = file('../client/node_modules/@fontsource-variable/josefin-sans/files/josefin-sans-latin-wght-normal.woff2', 'font/woff2')
const heart = file('../client/src/Assets/Landing/heart.webp', 'image/webp')
const shot = (name) => file(`./build/capture/${name}.jpg`, 'image/jpeg')

const THUMBNAILS = [
  { name: 'trailer', color: '#B3283F', dark: '#8F1D31', kicker: 'Tráiler', title: 'La salud,\nen tus\nmanos', laptop: 'doctor-laptop', phone: 'patient-phone' },
  { name: 'demo', color: '#6F4FA3', dark: '#573C85', kicker: 'Demo completa', title: 'Un caso,\nde punta\na punta', laptop: 'admin-laptop', phone: 'doctor-phone' },
]

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
for (const { name, color, dark, kicker, title, laptop, phone } of THUMBNAILS) {
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: Josefin; src: url(${font}); font-weight: 100 700 }
    * { box-sizing: border-box; margin: 0 }
    body { width: 1280px; height: 720px; overflow: hidden; position: relative; background: ${color}; color: #fff; font-family: Josefin }
    body > * { position: absolute }
    .blob { width: 820px; height: 820px; right: -210px; top: -60px; border-radius: 50%; background: ${dark} }
    .brand { left: 60px; top: 48px; display: flex; align-items: center; gap: 18px; font-size: 52px; font-weight: 700; line-height: 1 }
    .brand span { padding-top: 10px }
    .kicker { left: 60px; top: 172px; padding: 17px 24px 9px; border-radius: 10px; background: #FCEADE; color: ${color}; font-size: 36px; font-weight: 700; line-height: 1 }
    h1 { left: 60px; top: 268px; font-size: 128px; line-height: .98; letter-spacing: -.02em; white-space: pre }
    .laptop { left: 640px; top: 190px; width: 800px; border: 12px solid #1A1A1A; border-radius: 20px }
    .phone { left: 990px; top: 118px; width: 250px; border: 10px solid #1A1A1A; border-radius: 38px; box-shadow: -10px 14px 40px rgba(0, 0, 0, .4) }
    img { display: block }
  </style>
  <div class="blob"></div>
  <div class="brand"><img src="${heart}" height="76" alt=""><span>Justina.io</span></div>
  <div class="kicker">${kicker}</div><h1>${title}</h1>
  <img class="laptop" src="${shot(laptop)}" alt=""><img class="phone" src="${shot(phone)}" alt="">`)
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((image) => image.decode())]))
  await page.screenshot({ path: new URL(`./youtube/${name}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 92 })
}
await browser.close()
console.log('✅ videos/youtube/trailer.jpg, videos/youtube/demo.jpg')
