import { expect, test } from '@playwright/test'

// The projects run at the same time: each one has its own patient and doctor, so they never want the same hour
const people = {
  desktop: { email: 'juan@patient.com', specialty: 'Pediatría', doctor: 'Carlos Domínguez' },
  mobile: { email: 'maria@patient.com', specialty: 'Reumatología', doctor: 'Sofía Gutiérrez' },
}

test('the patient books an appointment for a date, sees it and cancels it', async ({ page }, testInfo) => {
  const { email, specialty, doctor } = people[testInfo.project.name]
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(process.env.E2E_PASSWORD)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page).toHaveURL('/patient')

  await page.goto('/new-turn')
  await page.getByLabel('Especialidad').selectOption(specialty)
  await page.getByLabel('Profesional').selectOption(doctor)
  await page.getByLabel('Tipo de turno').selectOption('Laboratorio')
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  const day = page.getByRole('button', { name: / de /, disabled: false }).first()
  const date = await day.getAttribute('aria-label')
  await day.click()
  await page.getByRole('button', { name: '10:00 AM' }).click()
  await page.getByRole('button', { name: 'Confirmar turno' }).click()
  await expect(page.getByText('¡Turno agendado!')).toBeVisible()
  await page.mouse.click(5, 5) // outside of the message

  await expect(page).toHaveURL('/view-turn')
  await page.reload() // What is seen now comes from the API
  const appointment = page.getByRole('listitem').filter({ hasText: `${date}, 10:00 AM` })
  await expect(appointment).toContainText(doctor)
  await expect(appointment).toContainText('Pendiente')

  await appointment.getByRole('button', { name: 'Cancelar turno' }).click()
  await page.getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByText('Turno cancelado')).toBeVisible()
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(appointment).toHaveCount(0)
})
