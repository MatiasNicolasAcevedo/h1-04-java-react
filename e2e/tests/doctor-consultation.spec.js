import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const password = process.env.E2E_PASSWORD
const apiUrl = 'http://localhost:8080/v1/api'

// The projects run at the same time: each one has its own doctor and patient, so they never want the same hour
const people = {
  desktop: { doctorEmail: 'doctor1@doctor.com', patientName: 'Juan Perez' },
  mobile: { doctorEmail: 'doctor2@doctor.com', patientName: 'Maria Lopez' },
}

// Answers of the API, to check what was saved and not only what the screen says
const openApi = async (request, email) => {
  const login = await request.post(`${apiUrl}/auth/login`, { data: { email, password } })
  const { token, id } = (await login.json()).data
  const call = async (method, path, data) => {
    const response = await request[method](`${apiUrl}/${path}`, { data, headers: { Authorization: `Bearer ${token}` } })
    expect(response.ok(), `${method} ${path}`).toBe(true)
    return response.json()
  }
  return { doctorId: id, call }
}

const closeMessage = (page) => page.mouse.click(5, 5) // outside of it

let api, doctorId, patientId

// The examples depend on the day: the consultation needs an appointment of today
test.beforeEach(async ({ page, request }, testInfo) => {
  const { doctorEmail, patientName } = people[testInfo.project.name]
  const session = await openApi(request, doctorEmail)
  api = session.call
  doctorId = session.doctorId
  const { patients } = await api('get', 'patients/getAllPatients')
  patientId = patients.find(({ user }) => `${user.firstName} ${user.lastName}` === patientName).id
  // A consultation can only start on the day of the appointment: the doctor works today, whatever day it is
  await api('put', `doctors/updateDoctor/${doctorId}`, {
    workdays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
  })
  const today = await page.evaluate(() => new Date().toLocaleDateString('sv')) // 2026-12-23
  const { doctor } = await api('get', `doctors/getDoctorById/${doctorId}`)
  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  const taken = [...doctor.appointments, ...patient.appointments]
  const appointmentHour = doctor.schedule.find((hour) =>
    !taken.some((a) => a.appointmentDate === today && a.appointmentHour === hour)
  )
  await api('post', 'appointments/createAppointment', {
    doctorId, patientId, appointmentDate: today, appointmentHour, typeOfAppointment: 'FOLLOW_UP',
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill(doctorEmail)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('link', { name: new RegExp(`${patientName}.*Pendiente`) }).first().click()
  await page.getByRole('button', { name: 'Iniciar consulta' }).click()
})

test('the doctor prescribes a medication in a treatment of the patient', async ({ page }) => {
  await page.getByRole('button', { name: 'Finalizar consulta' }).click()
  await page.getByRole('link', { name: 'Agregar receta' }).click()
  const dose = `${Date.now()} mg`
  await page.getByLabel('Medicamento').selectOption('Aspirina')
  await page.getByLabel('Dosis').fill(dose)
  await page.getByLabel('Frecuencia').fill('Cada 8 horas')
  await page.getByLabel('Duración').fill('7 días')
  await page.getByLabel('Indicaciones extras').fill('Con las comidas')

  await page.getByLabel('Tratamiento', { exact: true }).selectOption('Nuevo tratamiento')
  const treatmentName = `Dolor lumbar ${Date.now()}`
  await page.getByLabel('Nombre del tratamiento').fill(treatmentName)
  await page.getByLabel('Indicaciones del tratamiento').fill('Reposo')
  await page.getByRole('button', { name: 'Revisar receta' }).click()
  await page.getByRole('button', { name: 'Firmar' }).click()
  await expect(page.getByText('¡Receta guardada!')).toBeVisible()
  await closeMessage(page)

  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  const { medicalPrescriptions } = patient.treatments.find((t) => t.treatmentName === treatmentName)
  expect(medicalPrescriptions).toMatchObject([
    { doseSize: dose, indications: 'Duración: 7 días. Con las comidas', medication: { medicationName: 'Aspirina' } },
  ])

  await page.getByRole('link', { name: 'Agregar receta' }).click()
  await page.getByLabel('Tratamiento', { exact: true }).selectOption(treatmentName)
  await expect(page.getByText(`Aspirina, ${dose}, Cada 8 horas`)).toBeVisible()
})

test('the doctor books the next appointment and saves the notes', async ({ page }) => {
  const before = await api('get', `appointments/getByDoctorId/${doctorId}`)
  const attended = (appointments) => appointments.filter((a) => a.status === 'ATTENDED').length
  const notes = `Presión normal ${Date.now()}`
  await page.getByLabel('Notas de la consulta').fill(notes)
  await page.getByRole('button', { name: 'Finalizar consulta' }).click()

  await page.getByRole('link', { name: 'Agendar turno' }).click()
  await page.getByLabel('Tipo de turno').selectOption('Laboratorio')
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  await page.getByRole('button', { name: / de /, disabled: false }).first().click()
  await page.getByRole('button', { name: /[AP]M$/ }).first().click()
  await page.getByRole('button', { name: 'Agendar', exact: true }).click()
  await expect(page.getByText('¡Turno agendado!')).toBeVisible()
  const appointments = await api('get', `appointments/getByDoctorId/${doctorId}`)
  const booked = appointments.filter((a) => !before.some((b) => b.appointmentId === a.appointmentId))
  expect(booked).toContainEqual(
    expect.objectContaining({ patientId, typeOfAppointment: 'LAB', status: 'SCHEDULED' })
  )
  await closeMessage(page)

  await page.getByRole('button', { name: 'Guardar notas y terminar' }).click()
  await expect(page.getByText('Las notas quedaron guardadas en la historia clínica.')).toBeVisible()
  await closeMessage(page)
  await expect(page).toHaveURL('/doctorPatient')
  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  expect(patient.medicalHistory).toContain(notes)
  const finished = await api('get', `appointments/getByDoctorId/${doctorId}`)
  expect(attended(finished)).toBe(attended(before) + 1)
  await expect(page.getByText('Atendido').first()).toBeVisible()
})

// The server has no key here, so its two answers are simulated. The recording is real
test('the doctor dictates the notes', async ({ page }) => {
  await page.route('**/v1/api/dictation/getStatus', (route) => route.fulfill({ json: { enabled: true } }))
  const recordings = []
  await page.route('**/v1/api/dictation/transcribe', (route) => {
    recordings.push(route.request().postDataBuffer())
    return route.fulfill({ json: { text: 'Presión normal.' } })
  })
  await page.reload()

  await page.getByRole('button', { name: 'Dictar las notas' }).click()
  await page.waitForTimeout(1000) // of voice
  await page.getByRole('button', { name: 'Escuchando... tocá para parar' }).click()

  await expect(page.getByLabel('Notas de la consulta')).toHaveValue('Presión normal.')
  expect(recordings).toHaveLength(1)
  expect(recordings[0].toString('latin1')).toContain('Content-Type: audio/webm')
  expect(recordings[0].length).toBeGreaterThan(1000)
})

test('the doctor moves an appointment to another date', async ({ page }) => {
  const scheduled = async () =>
    (await api('get', `appointments/getByDoctorId/${doctorId}`)).filter((a) => a.status === 'SCHEDULED')
  const before = await scheduled()
  await page.goto('/doctorPatient')
  await page.getByRole('link', { name: /Pendiente/ }).first().click()
  await page.getByRole('button', { name: 'Reagendar' }).click()
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  const day = page.getByRole('button', { name: / de /, disabled: false }).last()
  const date = await day.getAttribute('aria-label')
  await day.click()
  await page.getByRole('button', { name: /[AP]M$/ }).last().click()
  await page.getByRole('button', { name: 'Confirmar el cambio' }).click()
  await expect(page.getByText('¡Turno reagendado!')).toBeVisible()
  await closeMessage(page)

  await page.reload()
  await expect(page.getByText(date, { exact: true })).toBeVisible()
  await expect(page.getByText(/^Vas a poder iniciar la consulta el/)).toBeVisible()
  const after = await scheduled()
  const moved = after.filter((a) => before.some((b) => b.appointmentId === a.appointmentId && b.appointmentDate !== a.appointmentDate))
  expect(after).toHaveLength(before.length)
  expect(moved).toHaveLength(1)
  const longDate = new Date(`${moved[0].appointmentDate}T12:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })
  expect(date).toContain(longDate)
})

test('the doctor sees the real record of the patient', async ({ page }) => {
  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  const [treatment] = patient.treatments
  const goBack = () => page.getByRole('button', { name: 'Volver' }).click()

  await page.getByRole('link', { name: 'Historia clínica' }).click()
  await expect(page.getByText(patient.medicalHistory[0], { exact: true })).toBeVisible()
  await goBack()

  await page.getByRole('link', { name: 'Tratamiento' }).click()
  await expect(page.getByRole('heading', { name: treatment.treatmentName })).toBeVisible()
  await goBack()

  await page.getByRole('link', { name: 'Medicación' }).click()
  const [prescription] = treatment.medicalPrescriptions
  await expect(page.getByRole('heading', { name: prescription.medication.medicationName }).first()).toBeVisible()
  await expect(page.getByText(`Tratamiento: ${treatment.treatmentName}`).first()).toBeVisible()
  await goBack()
})

test('the doctor adds a study to the record of the patient, downloads it, corrects it, removes it and restores it', async ({ page }) => {
  // Without accents: where the system has no UTF-8 locale, Chromium replaces the whole name of the download
  const name = `Hemograma ${Date.now()}`
  const study = Buffer.from('%PDF-1.7 study')
  await page.getByRole('link', { name: 'Estudios' }).click()
  await page.getByRole('button', { name: 'Cargar estudio' }).click()
  await page.getByLabel(/^Archivo/).setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: study })
  await page.getByLabel('Nombre del estudio').fill(name)
  await page.getByLabel('Fecha del estudio').fill('2026-03-10')
  await page.getByLabel('Tipo de estudio').selectOption('Análisis de laboratorio')
  await page.getByRole('button', { name: 'Guardar estudio' }).click()
  await expect(page.getByText(`«${name}» quedó guardado en la ficha del paciente.`)).toBeVisible()

  await page.reload() // What is seen now comes from the API
  const card = page.getByRole('article').filter({ hasText: name })
  await expect(card).toContainText('10/03/2026 · PDF')
  const downloading = page.waitForEvent('download')
  await card.getByRole('button', { name: `Descargar ${name}` }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toBe(`${name}.pdf`)
  expect(await readFile(await download.path())).toEqual(study)

  const corrected = `${name} completo`
  await page.getByRole('button', { name: `Corregir ${name}` }).click()
  await page.getByLabel('Nombre del estudio').fill(corrected)
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page.getByText(`Los datos de «${corrected}» quedaron corregidos.`)).toBeVisible()

  await page.getByRole('button', { name: `Quitar ${corrected}` }).click()
  await expect(page.getByText(`«${corrected}» ya no está en la ficha.`)).toBeVisible()
  const { files } = await api('get', `patients/getPatientFiles/${patientId}`)
  expect(files.map((file) => file.name)).not.toContain(corrected)
  await page.getByRole('button', { name: 'Ver estudios quitados' }).click()
  await page.getByRole('button', { name: `Restaurar ${corrected}` }).click()
  await expect(page.getByText(`«${corrected}» volvió a la ficha del paciente.`)).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: `Descargar ${corrected}` })).toBeVisible()
})
