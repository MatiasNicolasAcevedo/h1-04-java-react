import { mkdir, writeFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const password = process.env.E2E_PASSWORD
const apiUrl = 'http://localhost:8080/v1/api'
const folder = new URL('../../client/public/manual-images/', import.meta.url)
const patientName = 'Juan Perez'

const signIn = async (page, email, url) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page).toHaveURL(url)
}

// Saves what is on the screen as client/public/manual-images/<name>-<size>.webp, starting at `from` if it is given
const shoot = async (page, name, from) => {
  await expect(page.getByText(/^Cargando/)).toHaveCount(0)
  await page.waitForLoadState('networkidle')
  if (from) {
    // Under the top bar of the phone
    await from.evaluate((element) => window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - 80))
  }
  await page.evaluate(() => document.activeElement?.blur())
  const png = await page.screenshot({ animations: 'disabled' })
  // Playwright has no WebP, and the browser does: about five times smaller
  const canvas = await page.context().newPage()
  const webp = await canvas.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const { width, height } = image
    const drawing = Object.assign(document.createElement('canvas'), { width, height })
    drawing.getContext('2d').drawImage(image, 0, 0)
    return drawing.toDataURL('image/webp', 0.85).split(',')[1]
  }, png.toString('base64'))
  await canvas.close()
  await mkdir(folder, { recursive: true })
  await writeFile(new URL(`${name}-${test.info().project.name}.webp`, folder), Buffer.from(webp, 'base64'))
}

// The examples of the server have no studies, and on some days no appointment for today
test.beforeAll(async ({ playwright }) => {
  const request = await playwright.request.newContext()
  const login = await request.post(`${apiUrl}/auth/login`, { data: { email: 'doctor1@doctor.com', password } })
  const { token, id: doctorId } = (await login.json()).data
  const call = async (method, path, options) => {
    const response = await request[method](`${apiUrl}/${path}`, { headers: { Authorization: `Bearer ${token}` }, ...options })
    expect(response.ok(), `${method} ${path}`).toBe(true)
    return response.json()
  }

  const { patients } = await call('get', 'patients/getAllPatients')
  const patientId = patients.find(({ user }) => `${user.firstName} ${user.lastName}` === patientName).id

  const { files } = await call('get', `patients/getPatientFiles/${patientId}`)
  if (files.length === 0) {
    const file = { name: 'study.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 example') }
    for (const [name, date, type] of [
      ['Ecocardiograma', '2026-10-05', 'CARDIOLOGY'],
      ['Análisis de sangre', '2026-11-12', 'LABORATORY'],
    ]) {
      await call('post', `patients/uploadFile/${patientId}`, { multipart: { file, name, date, type } })
    }
  }

  const today = new Date().toLocaleDateString('sv', { timeZone: process.env.APP_TIME_ZONE }) // 2026-12-23
  const appointments = await call('get', `appointments/getByDoctorId/${doctorId}`)
  if (!appointments.some((one) => one.appointmentDate === today && one.patientId === patientId)) {
    await call('put', `doctors/updateDoctor/${doctorId}`, {
      data: { workdays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] },
    })
    await call('post', 'appointments/createAppointment', {
      data: { doctorId, patientId, appointmentDate: today, appointmentHour: 'NINE_AM', typeOfAppointment: 'FOLLOW_UP' },
    })
  }
  await request.dispose()
})

test('first steps', async ({ page }) => {
  await page.goto('/login')
  await shoot(page, 'login')
})

test('patient', async ({ page }) => {
  await signIn(page, 'juan@patient.com', '/patient')
  await expect(page.getByRole('heading', { name: `¡Hola ${patientName}` })).toBeVisible()
  await shoot(page, 'patient-home')

  await page.getByRole('navigation').getByRole('button', { name: 'Urgencia' }).click()
  await shoot(page, 'patient-urgency')
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()

  await page.goto('/new-turn')
  await page.getByLabel('Especialidad').selectOption('Cardiología')
  await page.getByLabel('Profesional').selectOption({ index: 1 })
  await page.getByLabel('Tipo de turno').selectOption('Seguimiento')
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  await page.getByRole('button', { name: / de /, disabled: false }).nth(4).click()
  await page.getByRole('button', { name: '10:00 AM' }).click()
  await shoot(page, 'patient-new-appointment', page.getByRole('heading', { name: 'Día' }))

  await page.goto('/view-turn')
  await expect(page.getByRole('button', { name: 'Cancelar turno' }).first()).toBeVisible()
  await shoot(page, 'patient-appointments')

  await page.goto('/treatment-medication')
  await expect(page.getByText(/^Dosis/).first()).toBeVisible()
  await shoot(page, 'patient-medication')

  await page.goto('/treatment-studies')
  await expect(page.getByRole('button', { name: /^Descargar/ })).toHaveCount(2)
  await shoot(page, 'patient-studies')

  await page.goto('/treatment-history')
  await expect(page.getByRole('heading', { name: 'Historia clínica' })).toBeVisible()
  await shoot(page, 'patient-history')
})

test('doctor', async ({ page }) => {
  await signIn(page, 'doctor1@doctor.com', '/doctorPatient')
  const appointment = page.getByRole('link', { name: new RegExp(`${patientName}.*Pendiente`) }).first()
  await expect(appointment).toBeVisible()
  await shoot(page, 'doctor-agenda')

  await appointment.click()
  await page.getByRole('button', { name: 'Reagendar' }).click()
  await expect(page.getByRole('heading', { name: 'Día' })).toBeVisible()
  await shoot(page, 'doctor-reschedule', page.getByRole('heading', { name: 'Turno actual' }))
  await page.getByRole('button', { name: 'Dejarlo como está' }).click()

  await page.getByRole('button', { name: 'Iniciar consulta' }).click()
  await page
    .getByLabel('Notas de la consulta')
    .fill('Presión 130/80. Se siente bien y toma la medicación todos los días. Pido análisis de sangre para el próximo control.')
  await shoot(page, 'doctor-consultation', page.getByRole('main').getByRole('link', { name: 'Historia clínica' }))

  // Nothing is saved: the screenshots of the phone need the same appointment
  await page.getByRole('button', { name: 'Finalizar consulta' }).click()
  await expect(page.getByRole('heading', { name: 'Resumen de la consulta' })).toBeVisible()
  await shoot(page, 'doctor-closing')

  await page.getByRole('link', { name: 'Agregar receta' }).click()
  await page.getByLabel('Medicamento').selectOption('Aspirina')
  await page.getByLabel('Dosis').fill('100 mg')
  await page.getByLabel('Frecuencia').fill('Una vez por día')
  await page.getByLabel('Duración').fill('30 días')
  await shoot(page, 'doctor-prescription', page.getByText('Medicamento', { exact: true }))

  await page.getByRole('navigation').getByRole('link', { name: 'Pacientes' }).click()
  await page.getByRole('link', { name: patientName }).click()
  await expect(page.getByRole('heading', { name: 'Ficha del paciente' })).toBeVisible()
  await shoot(page, 'doctor-record')

  await page.getByRole('main').getByRole('link', { name: 'Estudios' }).click()
  await expect(page.getByRole('button', { name: /^Quitar/ })).toHaveCount(2)
  await shoot(page, 'doctor-studies', page.getByRole('button', { name: 'Cargar estudio' }))
})

test('admin', async ({ page }) => {
  await signIn(page, 'admin1@admin.com', '/admin')
  await expect(page.getByRole('article').first()).toBeVisible()
  await shoot(page, 'admin-agenda')

  const person = async (documentNumber, email) => {
    await page.getByLabel('Nombre').fill('Lucía')
    await page.getByLabel('Apellido').fill('Sosa')
    await page.getByLabel('Tipo de documento').selectOption('DNI')
    await page.getByLabel('Número de documento').fill(documentNumber)
    await page.getByLabel('Correo electrónico').fill(email)
    await page.getByLabel('Obra social').selectOption({ index: 1 })
  }
  await page.goto('/adminPatients')
  await expect(page.getByText('juan@patient.com')).toBeVisible()
  await shoot(page, 'admin-patients')
  await page.getByRole('button', { name: 'Agregar paciente' }).click()
  await person('30123456', 'lucia@example.com')
  await shoot(page, 'admin-add-patient')

  await page.goto('/adminDoctors')
  await page.getByRole('button', { name: 'Agregar médico' }).click()
  await person('30123456', 'lucia@example.com')
  await page.getByLabel('Especialidad').selectOption('Cardiología')
  await page.getByLabel('Matrícula').fill('MN12345')
  for (const day of ['Lunes', 'Miércoles', 'Viernes']) await page.getByLabel(day).check()
  await shoot(page, 'admin-add-doctor', page.getByText('Obra social', { exact: true }))

  await page.goto('/adminTransplant')
  await shoot(page, 'admin-transplant')
})
