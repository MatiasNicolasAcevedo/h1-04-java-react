import { expect, test } from '@playwright/test'

test('the help opens the manual at the page the patient is looking at, and the manual fits the screen', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('ana@patient.com')
  await page.getByLabel('Contraseña').fill(process.env.E2E_PASSWORD)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page).toHaveURL('/patient')
  await page.goto('/new-turn')

  const opening = page.waitForEvent('popup')
  await page.getByRole('link', { name: /^Ayuda/ }).click()
  const manual = await opening

  await expect(manual).toHaveURL('/manual/paciente#pedir-un-turno')
  await expect(manual.getByRole('heading', { name: 'Pedir un turno' })).toBeInViewport()
  for (const width of [320, 375, 768, 1024, 1440]) {
    await manual.setViewportSize({ width, height: 800 })
    for (const path of ['/manual', '/manual/doctor']) {
      await manual.goto(path)
      await expect(manual.getByRole('heading', { level: 1 })).toBeVisible()
      const contentWidth = await manual.evaluate(() => document.documentElement.scrollWidth)
      expect(contentWidth, `${path} is wider than ${width} px`).toBeLessThanOrEqual(width)
    }
  }
})
