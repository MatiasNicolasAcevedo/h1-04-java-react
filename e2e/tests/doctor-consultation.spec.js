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

// The example data has no appointments: the consultation needs one
test.beforeEach(async ({ page, request }, testInfo) => {
  const { doctorEmail, patientName } = people[testInfo.project.name]
  const session = await openApi(request, doctorEmail)
  api = session.call
  doctorId = session.doctorId
  const { patients } = await api('get', 'patients/getAllPatients')
  patientId = patients.find(({ user }) => `${user.firstName} ${user.lastName}` === patientName).id
  const { doctor } = await api('get', `doctors/getDoctorById/${doctorId}`)
  const isTaken = (day, hour) =>
    doctor.appointments.some((a) => a.isActive && a.appointmentDay === day && a.appointmentHour === hour)
  const [day, hour] = doctor.workdays
    .flatMap((day) => doctor.schedule.map((hour) => [day, hour]))
    .find((slot) => !isTaken(...slot))
  await api('post', 'appointments/createAppointment', {
    doctorId, patientId, appointmentDay: day, appointmentHour: hour, typeOfAppointment: 'FOLLOW_UP',
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill(doctorEmail)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText(patientName).first().click()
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
  const notes = `Presión normal ${Date.now()}`
  await page.getByLabel('Notas de la consulta').fill(notes)
  await page.getByRole('button', { name: 'Finalizar consulta' }).click()

  await page.getByRole('link', { name: 'Agendar turno' }).click()
  await page.getByLabel('Tipo de turno').selectOption('Laboratorio')
  await page.getByRole('button', { name: /^(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo)$/ }).last().click()
  await page.getByRole('button', { name: /[AP]M$/ }).first().click()
  await page.getByRole('button', { name: 'Agendar', exact: true }).click()
  await expect(page.getByText('¡Turno agendado!')).toBeVisible()
  const appointments = await api('get', `appointments/getByDoctorId/${doctorId}`)
  expect(appointments).toContainEqual(
    expect.objectContaining({ patientId, typeOfAppointment: 'LAB', isActive: true })
  )
  await closeMessage(page)

  await page.getByRole('button', { name: 'Guardar notas y terminar' }).click()
  await expect(page.getByText('Las notas quedaron guardadas en la historia clínica.')).toBeVisible()
  await closeMessage(page)
  await expect(page).toHaveURL('/doctorPatient')
  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  expect(patient.medicalHistory).toContain(notes)
})

test('the doctor sees the real record of the patient', async ({ page }) => {
  const { patient } = await api('get', `patients/getPatientById/${patientId}`)
  const [treatment] = patient.treatments
  const { token } = JSON.parse(await page.evaluate(() => localStorage.getItem('authData')))
  const upload = await page.request.post(`${apiUrl}/patients/uploadFile/${patientId}`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: { file: { name: 'study.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 study') } },
  })
  expect(upload.ok()).toBe(true)
  const goBack = () => page.locator('.backPage').click()

  await page.getByRole('link', { name: 'Historia Clinica' }).click()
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

  await page.getByRole('link', { name: 'Estudios' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /^Descargar/ }).last().click()
  expect((await download).suggestedFilename()).toMatch(/^archivo-\d+\.pdf$/)
})
