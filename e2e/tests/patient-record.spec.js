import { expect, test } from '@playwright/test'

// Nobody changes her record in the other tests, which run at the same time
test('the patient sees their own treatment, history, medication and studies, and no invented data', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('ana@patient.com')
  await page.getByLabel('Contraseña').fill(process.env.E2E_PASSWORD)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page).toHaveURL('/patient')

  await page.goto('/treatments')
  const answer = page.waitForResponse(/getPatientById/) // after leaving the home, which asks for the same
  await page.getByRole('main').getByRole('link', { name: 'Tratamiento' }).click()
  const { patient } = await (await answer).json()
  const [treatment] = patient.treatments
  await expect(page.getByRole('heading', { name: treatment.treatmentName })).toBeVisible()

  const open = async (section) => {
    await page.getByRole('button', { name: 'Volver' }).click()
    await page.getByRole('main').getByRole('link', { name: section }).click()
    await expect(page.getByRole('heading', { name: section, level: 1 })).toBeVisible()
  }
  await open('Medicación')
  const [{ medication }] = treatment.medicalPrescriptions
  await expect(page.getByRole('heading', { name: medication.medicationName }).first()).toBeVisible()
  await open('Historia clínica')
  await expect(page.getByText(patient.medicalHistory[0], { exact: true })).toBeVisible()
  await open('Estudios')
  await expect(page.getByText(/Todavía no tenés estudios/)).toBeVisible()
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(page.getByRole('main').getByRole('link', { name: 'Medicación' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('link', { name: /Actividad física|Nutrición/ })).toHaveCount(0)
})
