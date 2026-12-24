// Takes the screens of the app that the landing shows: client/src/Assets/Landing/screens/*.webp
// Run it again when those pages change. With the app running (./scripts/dev.sh), from e2e/:
//   E2E_PASSWORD=<SEED_DEFAULT_PASSWORD of server/.env> node landing-screens.mjs
// It books up to three appointments for today and makes doctor1 work every day; the next start of the server undoes it.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const APP = 'http://localhost:5173'
const API = 'http://localhost:8080/v1/api'
const OUTPUT = new URL('../client/src/Assets/Landing/screens/', import.meta.url)
const PHONE = { width: 390, height: 844 }
const LAPTOP = { width: 1120, height: 700 }
const password = process.env.E2E_PASSWORD
if (!password) throw new Error('E2E_PASSWORD is missing')

const call = async (method, path, { token, data } = {}) => {
  const response = await fetch(`${API}/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: data && JSON.stringify(data),
  })
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`)
  return response.json()
}

// A consultation needs an appointment of today, on a day when the doctor works
const bookToday = async () => {
  const { token, id: doctorId } = (await call('POST', 'auth/login', { data: { email: 'doctor1@doctor.com', password } })).data
  await call('PUT', `doctors/updateDoctor/${doctorId}`, {
    token,
    data: { workdays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] },
  })
  const { patients } = await call('GET', 'patients/getAllPatients', { token })
  const { doctor } = await call('GET', `doctors/getDoctorById/${doctorId}`, { token })
  const today = new Date().toLocaleDateString('sv')
  const free = doctor.schedule.filter(
    (hour) => !doctor.appointments.some((a) => a.appointmentDate === today && a.appointmentHour === hour)
  )
  for (const [index, name] of ['Juan', 'Maria', 'Carlos'].entries()) {
    const { id: patientId } = patients.find(({ user }) => user.firstName === name)
    // Another doctor may have that patient at that hour: then this one is left out
    await call('POST', 'appointments/createAppointment', {
      token,
      data: { doctorId, patientId, appointmentDate: today, appointmentHour: free.at(-1 - index), typeOfAppointment: 'FOLLOW_UP' },
    }).catch((error) => console.warn(error.message))
  }
}

const browser = await chromium.launch()
const encoder = await browser.newPage()

const toWebp = async (png) => {
  const dataUrl = await encoder.evaluate(async (base64) => {
    const image = new Image()
    image.src = `data:image/png;base64,${base64}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    canvas.getContext('2d').drawImage(image, 0, 0)
    return canvas.toDataURL('image/webp', 0.8)
  }, png.toString('base64'))
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

const take = async (name, email, viewport, open) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2 })
  const page = await context.newPage()
  await page.goto(`${APP}/login`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.waitForURL((url) => url.pathname !== '/login')
  await open(page)
  await page.waitForLoadState('networkidle')
  await writeFile(new URL(`${name}.webp`, OUTPUT), await toWebp(await page.screenshot()))
  console.log(`✅ ${name}`)
  await context.close()
}

const openConsultation = async (page) => {
  await page.getByRole('link', { name: /Juan Perez.*Pendiente/ }).first().click()
  await page.getByRole('button', { name: 'Iniciar consulta' }).click()
}

try {
  await mkdir(OUTPUT, { recursive: true })
  await bookToday()
  await take('patient-appointments', 'juan@patient.com', PHONE, (page) => page.goto(`${APP}/view-turn`))
  await take('patient-medication', 'juan@patient.com', PHONE, (page) => page.goto(`${APP}/treatment-medication`))
  await take('doctor-agenda', 'doctor1@doctor.com', LAPTOP, (page) => page.getByRole('link', { name: /Pendiente/ }).first().waitFor())
  await take('doctor-consultation', 'doctor1@doctor.com', PHONE, openConsultation)
  await take('admin-agenda', 'admin1@admin.com', LAPTOP, (page) => page.getByText('Pendiente').first().waitFor())
} finally {
  await browser.close()
}
