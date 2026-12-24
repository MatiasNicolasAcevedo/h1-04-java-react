// Goes through the whole app with an example patient and saves what a camera needs: a picture of every change of the
// screen and where the cursor was. render.mjs gives it its timing afterwards, so a new voice needs no new recording.
// With the app running and its database just created (videos/README.md explains it), from the root:
//   E2E_PASSWORD=<SEED_DEFAULT_PASSWORD of server/.env> node videos/capture.mjs
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const { chromium } = createRequire(new URL('../e2e/package.json', import.meta.url))('@playwright/test')

const APP = 'http://localhost:5173'
const MAILBOX = 'http://localhost:8025'
const BUILD = new URL('./build/capture/', import.meta.url)
const LAPTOP = { width: 1120, height: 630 }
const PHONE = { width: 360, height: 740 }
const password = process.env.E2E_PASSWORD
if (!password) throw new Error('E2E_PASSWORD is missing')

const LUCIA = { firstName: 'Lucía', lastName: 'Sosa', document: '38456120', email: 'lucia.sosa@example.com' }
const NOTES = 'Se siente bien y sin fiebre. Presión 120/80. Toma la medicación todos los días. Repetimos los análisis en un mes.'

await rm(BUILD, { recursive: true, force: true })
await mkdir(BUILD, { recursive: true })
const browser = await chromium.launch({
  channel: 'chromium', // The complete browser: the light one only speaks English
  args: ['--lang=es-AR', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  env: { ...process.env, LANGUAGE: 'es' }, // The texts of the browser itself, such as those of the file field
})
const scenes = {}
let pictures = 0

// One person with their device. Every method adds events to the scene that is open
class Camera {
  static async open(device) {
    const camera = new Camera()
    camera.device = device
    camera.context = await browser.newContext({
      viewport: device === 'phone' ? PHONE : LAPTOP,
      isMobile: device === 'phone',
      hasTouch: device === 'phone',
      deviceScaleFactor: 2,
      locale: 'es-AR',
      timezoneId: process.env.APP_TIME_ZONE ?? 'America/Argentina/Buenos_Aires',
      permissions: ['microphone'],
    })
    camera.page = await camera.context.newPage()
    camera.page.setDefaultTimeout(10_000)
    // Only if the server runs with another date: see the README
    if (process.env.VIDEO_NOW) await camera.page.clock.setFixedTime(new Date(process.env.VIDEO_NOW))
    return camera
  }

  async signIn(email, secret = password) {
    await this.page.goto(`${APP}/login`)
    await this.page.getByLabel('Email').fill(email)
    await this.page.getByLabel('Contraseña').fill(secret)
    await this.page.getByRole('button', { name: 'Continuar' }).click()
    await this.page.waitForURL((url) => url.pathname !== '/login')
  }

  async scene(id, body) {
    this.events = []
    scenes[id] = { device: this.device, events: this.events }
    await this.settle()
    await this.shot()
    await body(this.page)
    this.hold(1)
    console.log(`✅ ${id} (${this.events.length} events)`)
  }

  async settle() {
    await this.page.waitForLoadState('networkidle')
    await this.page.getByText(/^Cargando/).first().waitFor({ state: 'hidden' })
    await this.page.waitForTimeout(250)
  }

  // Without ms it stays until the next event; with them it is a frame of a movement
  async shot(ms) {
    const image = `${String(++pictures).padStart(4, '0')}.jpg`
    await this.page.screenshot({ path: new URL(image, BUILD).pathname, type: 'jpeg', quality: 92 })
    this.events.push({ type: 'shot', image, ms })
  }

  // Shares with the other holds the time that the voice leaves free
  hold(weight = 1) {
    this.events.push({ type: 'hold', weight })
  }

  async move(target) {
    const box = await target.boundingBox()
    const { width, height } = this.page.viewportSize()
    if (!box || box.y + box.height / 2 > height - (this.device === 'phone' ? 66 : 8) || box.y < 0) await this.scrollTo(target)
    const { x, y, ...size } = await target.boundingBox()
    // On a wide button or field, near its start
    const at = { x: Math.min(x + Math.min(size.width / 2, 170), width - 10), y: y + size.height / 2 }
    this.events.push({ type: 'move', ...at })
  }

  async tap(target, { settle = true } = {}) {
    await this.move(target)
    this.events.push({ type: 'tap' })
    await target.click()
    if (settle) await this.settle()
    await this.shot()
  }

  async type(target, text, step = 2) {
    await this.move(target)
    this.events.push({ type: 'tap' })
    await target.click()
    const before = await target.inputValue()
    for (let end = step; end < text.length + step; end += step) {
      await target.fill(before + text.slice(0, end))
      await this.shot(70)
    }
  }

  async choose(target, option) {
    await this.move(target)
    this.events.push({ type: 'tap' })
    await target.selectOption(option)
    await this.settle()
    await this.shot()
  }

  async scrollTo(target, top = 150) {
    const [from, to] = await target.evaluate((element, margin) => {
      const limit = document.documentElement.scrollHeight - window.innerHeight
      const wanted = window.scrollY + element.getBoundingClientRect().top - margin
      return [window.scrollY, Math.max(0, Math.min(limit, wanted))]
    }, top)
    const steps = Math.min(20, Math.ceil(Math.abs(to - from) / 12))
    for (let step = 1; step <= steps; step++) {
      const eased = (1 - Math.cos((Math.PI * step) / steps)) / 2
      await this.page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), from + (to - from) * eased)
      await this.shot(34)
    }
  }

  // The camera gets closer to one part of the screen, or goes back
  async zoom(target, scale = 1.35) {
    const box = target && (await target.boundingBox())
    this.events.push({ type: 'zoom', scale: box ? scale : 1, x: box ? box.x + box.width / 2 : 0, y: box ? box.y + box.height / 2 : 0 })
  }

  async still(name) {
    await this.settle()
    await this.page.screenshot({ path: new URL(`${name}.jpg`, BUILD).pathname, type: 'jpeg', quality: 92 })
  }
}

const main = (page) => page.getByRole('main')
const menu = (page, name) => page.getByRole('navigation').getByRole('link', { name })
const day = (page, name) => page.getByRole('button', { name, disabled: false })

// ---------- Landing ----------
const visitor = await Camera.open('laptop')
await visitor.page.goto(APP)
await visitor.scene('landing', async (page) => {
  visitor.hold(2)
  await visitor.scrollTo(page.getByRole('heading', { name: 'Para pacientes' }), 90)
  visitor.hold(1)
  await visitor.scrollTo(page.getByRole('heading', { name: 'Para profesionales de la salud' }), 90)
})

// ---------- Administration ----------
const admin = await Camera.open('laptop')
await admin.signIn('admin1@admin.com')
await admin.scene('admin-agenda', async (page) => {
  admin.hold(2)
  await admin.choose(page.getByLabel('Médico'), 'Martín Álvarez')
})
await admin.scene('admin-patients', async (page) => {
  await admin.tap(menu(page, 'Pacientes'))
  const search = page.getByLabel('Buscar paciente por nombre, documento o correo')
  await admin.type(search, 'sosa', 1)
  await admin.settle()
  await admin.shot()
  admin.hold(1.5)
  await admin.tap(page.getByRole('button', { name: 'Agregar paciente' }))
})
await admin.scene('admin-add-patient', async (page) => {
  await admin.type(page.getByLabel('Nombre'), LUCIA.firstName)
  await admin.type(page.getByLabel('Apellido'), LUCIA.lastName)
  await admin.choose(page.getByLabel('Tipo de documento'), 'DNI')
  await admin.type(page.getByLabel('Número de documento'), LUCIA.document, 3)
  await admin.type(page.getByLabel('Correo electrónico'), LUCIA.email, 4)
  await admin.choose(page.getByLabel('Obra social'), { index: 1 })
  await admin.tap(page.getByRole('button', { name: 'Guardar' }))
  await page.getByRole('alert').getByText('ya tiene su cuenta').waitFor()
  await admin.settle()
  await admin.shot()
  admin.hold(1.5)
})

// The welcome email, in the local mailbox. The password is covered before the first picture
const { messages } = await (await fetch(`${MAILBOX}/api/v1/search?query=to:${LUCIA.email}`)).json()
const { HTML } = await (await fetch(`${MAILBOX}/api/v1/message/${messages[0].ID}`)).json()
const [, luciaPassword] = HTML.match(/Contraseña:<\/strong> (.+?)<\/p>/)
const mail = await Camera.open('laptop')
const logo = await readFile(new URL('../client/src/Assets/Imgs/logo.png', import.meta.url), 'base64')
await mail.page.setContent(HTML.replace('cid:logo', `data:image/png;base64,${logo}`))
await mail.page.evaluate(() => {
  const label = [...document.querySelectorAll('strong')].find((element) => element.textContent.startsWith('Contraseña'))
  const cover = Object.assign(document.createElement('span'), { textContent: '••••••••••' })
  label.nextSibling.replaceWith(' ', cover)
})
if ((await mail.page.content()).includes(luciaPassword)) throw new Error('The password is still in the email')
await mail.scene('admin-email', async () => {})

await admin.scene('admin-doctors', async (page) => {
  await admin.tap(menu(page, 'Médicos'))
  await admin.tap(page.getByRole('button', { name: 'Agregar médico' }))
  await admin.scrollTo(page.getByLabel('Especialidad'), 120)
  await admin.choose(page.getByLabel('Especialidad'), 'Cardiología')
  for (const name of ['Lunes', 'Miércoles']) await admin.tap(page.getByLabel(name), { settle: false })
})
await admin.scene('admin-transplant', async (page) => {
  await admin.tap(menu(page, 'Trasplante'))
  await admin.move(page.getByText('Ley Justina', { exact: true }))
})

// ---------- The patient, on the phone ----------
const patient = await Camera.open('phone')
await patient.page.goto(`${APP}/login`)
await patient.scene('patient-login', async (page) => {
  await patient.type(page.getByLabel('Email'), LUCIA.email, 4)
  await patient.type(page.getByLabel('Contraseña'), luciaPassword, 4)
  await patient.tap(page.getByRole('button', { name: 'Continuar' }))
  await page.getByRole('heading', { name: /^¡Hola/ }).waitFor()
  await patient.settle()
  await patient.shot()
  patient.hold(2)
})
await patient.scene('patient-new-appointment', async (page) => {
  await patient.tap(menu(page, 'Turnos'))
  await patient.tap(page.getByRole('link', { name: 'Agendar turno' }).or(page.getByRole('button', { name: 'Agendar turno' })))
  await patient.choose(page.getByLabel('Especialidad'), 'Cardiología')
  await patient.choose(page.getByLabel('Profesional'), 'Martín Álvarez')
  await patient.choose(page.getByLabel('Tipo de turno'), 'Seguimiento')
})
await patient.scene('patient-pick-date', async (page) => {
  await patient.scrollTo(page.getByRole('heading', { name: 'Día' }), 70)
  patient.hold(1.5)
  await patient.tap(day(page, / de /).first())
  await patient.tap(page.getByRole('button', { name: '10:00 AM' }))
  await patient.tap(page.getByRole('button', { name: 'Confirmar turno' }))
  await page.getByText('¡Turno agendado!').waitFor()
})
await patient.scene('patient-appointments', async (page) => {
  await page.mouse.click(5, 5) // outside of the message
  await patient.settle()
  await patient.shot()
  patient.hold(2)
  await patient.move(page.getByRole('button', { name: 'Cancelar turno' }).first())
})
await patient.scene('patient-urgency', async (page) => {
  await patient.tap(page.getByRole('navigation').getByRole('button', { name: 'Urgencia' }))
})
await patient.page.getByRole('button', { name: 'Cerrar', exact: true }).click()

// ---------- The doctor, on the computer ----------
const doctor = await Camera.open('laptop')
// Without a key of Groq the server cannot write what it hears: its two answers are simulated, as in the E2E tests
await doctor.page.route('**/v1/api/dictation/getStatus', (route) => route.fulfill({ json: { enabled: true } }))
await doctor.page.route('**/v1/api/dictation/transcribe', (route) => route.fulfill({ json: { text: NOTES } }))
await doctor.signIn('doctor1@doctor.com')
await doctor.scene('doctor-agenda', async (page) => {
  doctor.hold(1.5)
  await doctor.move(page.getByRole('link', { name: /Lucía Sosa/ }))
})
await doctor.scene('doctor-before', async (page) => {
  await doctor.tap(page.getByRole('link', { name: /Lucía Sosa/ }))
  doctor.hold(1.5)
  await doctor.move(page.getByRole('button', { name: 'Reagendar' }))
  doctor.hold(1)
  await doctor.tap(page.getByRole('button', { name: 'Iniciar consulta' }))
})
await doctor.scene('doctor-notes', async (page) => {
  await doctor.tap(page.getByRole('button', { name: 'Dictar las notas' }), { settle: false })
  await page.waitForTimeout(1200) // of voice
  await doctor.shot()
  doctor.hold(2)
  await doctor.tap(page.getByRole('button', { name: 'Escuchando... tocá para parar' }))
  await page.waitForFunction(() => document.querySelector('textarea')?.value)
  await doctor.shot()
  await doctor.scrollTo(page.getByLabel('Notas de la consulta'), 180)
  doctor.hold(1.5)
})
await doctor.scene('doctor-study', async (page) => {
  await doctor.tap(main(page).getByRole('link', { name: 'Estudios' }))
  await doctor.tap(page.getByRole('button', { name: 'Cargar estudio' }))
  await page.getByLabel(/^Archivo/).setInputFiles({
    name: 'ecocardiograma.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7 example'),
  })
  await doctor.shot()
  await doctor.type(page.getByLabel('Nombre del estudio'), 'Ecocardiograma', 2)
  await page.getByLabel('Fecha del estudio').fill('2026-12-14')
  await doctor.choose(page.getByLabel('Tipo de estudio'), 'Cardiológico')
  await doctor.tap(page.getByRole('button', { name: 'Guardar estudio' }))
  await page.getByText('quedó guardado en la ficha del paciente').waitFor()
  await doctor.shot()
})
await doctor.page.getByRole('button', { name: 'Volver' }).click()
await doctor.scene('doctor-next', async (page) => {
  await doctor.tap(page.getByRole('button', { name: 'Finalizar consulta' }))
  await doctor.tap(page.getByRole('link', { name: 'Agendar turno' }))
  await doctor.choose(page.getByLabel('Tipo de turno'), 'Laboratorio')
  await doctor.tap(page.getByRole('button', { name: 'Mes siguiente' }))
  await doctor.tap(day(page, /13 de enero/))
  await doctor.tap(page.getByRole('button', { name: '9:00 AM' }).or(page.getByRole('button', { name: '10:00 AM' })).first())
  await doctor.tap(page.getByRole('button', { name: 'Agendar', exact: true }))
  await page.getByText('¡Turno agendado!').waitFor()
})
await doctor.page.mouse.click(5, 5)
await doctor.scene('doctor-prescription', async (page) => {
  await doctor.tap(page.getByRole('link', { name: 'Agregar receta' }))
  await doctor.choose(page.getByLabel('Medicamento'), 'Losartán')
  await doctor.type(page.getByLabel('Dosis'), '50 mg')
  await doctor.type(page.getByLabel('Frecuencia'), 'Cada 24 horas', 3)
  await doctor.type(page.getByLabel('Duración'), '30 días', 2)
  await page.getByLabel('Indicaciones extras').fill('Por la mañana')
  const treatment = page.getByLabel('Tratamiento', { exact: true })
  if (await treatment.count()) await doctor.choose(treatment, 'Nuevo tratamiento')
  await doctor.type(page.getByLabel('Nombre del tratamiento'), 'Control postrasplante', 4)
  await page.getByLabel('Indicaciones del tratamiento').fill('Medicación diaria y análisis todos los meses')
  await doctor.shot()
})
await doctor.scene('doctor-sign', async (page) => {
  await doctor.tap(page.getByRole('button', { name: 'Revisar receta' }))
  doctor.hold(1.5)
  await doctor.tap(page.getByRole('button', { name: 'Firmar' }))
  await page.getByText('¡Receta guardada!').waitFor()
})
await doctor.page.mouse.click(5, 5)
await doctor.scene('doctor-finish', async (page) => {
  await doctor.tap(page.getByRole('button', { name: 'Guardar notas y terminar' }))
  await page.getByText('Las notas quedaron guardadas en la historia clínica.').waitFor()
  await page.mouse.click(5, 5)
  await page.getByText('Atendido').first().waitFor()
  await doctor.settle()
  await doctor.shot()
  await doctor.move(page.getByRole('link', { name: /Lucía Sosa/ }))
})

// ---------- The patient again ----------
await patient.page.goto(`${APP}/patient`)
await patient.scene('patient-medication', async (page) => {
  patient.hold(1)
  await patient.tap(main(page).getByRole('link', { name: 'Medicación' }))
})
await patient.scene('patient-studies', async (page) => {
  await patient.tap(menu(page, 'Tratamiento'))
  await patient.tap(main(page).getByRole('link', { name: 'Estudios' }))
  await patient.move(page.getByRole('button', { name: /^Descargar/ }).first())
})
await patient.scene('patient-history', async (page) => {
  await patient.tap(menu(page, 'Tratamiento'))
  await patient.tap(main(page).getByRole('link', { name: 'Historia clínica' }))
  patient.hold(2)
})
await menu(patient.page, 'Inicio').click() // The picture of the phone is taken there
await patient.settle()

// ---------- Help, and the pictures of every device ----------
await visitor.page.goto(`${APP}/manual/paciente`)
await visitor.scene('manual', async (page) => {
  visitor.hold(1)
  await visitor.scrollTo(page.getByRole('heading', { name: 'Pedir un turno' }), 90)
})
await visitor.page.goto(`${APP}/download`)
await visitor.scene('install', async () => {})

await doctor.still('doctor-laptop')
await admin.page.goto(`${APP}/admin`)
await admin.still('admin-laptop')
await patient.still('patient-phone')
const doctorPhone = await Camera.open('phone')
await doctorPhone.signIn('doctor1@doctor.com')
await doctorPhone.still('doctor-phone')
const adminPhone = await Camera.open('phone')
await adminPhone.signIn('admin1@admin.com')
await adminPhone.still('admin-phone')
const patientLaptop = await Camera.open('laptop')
await patientLaptop.signIn(LUCIA.email, luciaPassword)
await patientLaptop.still('patient-laptop')

await writeFile(new URL('capture.json', BUILD), JSON.stringify({ LAPTOP, PHONE, scenes }, null, 1))
await browser.close()
console.log(`${pictures} pictures`)
