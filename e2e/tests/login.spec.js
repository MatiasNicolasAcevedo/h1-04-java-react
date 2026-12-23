import { expect, test } from '@playwright/test'

// Example users loaded by the server on every start (README → "Iniciar sesión")
const password = process.env.E2E_PASSWORD
const roles = [
  {
    role: 'admin',
    email: 'admin1@admin.com',
    url: '/admin',
    content: (page) => page.getByRole('button', { name: 'Cerrar Sesión' }),
  },
  {
    role: 'doctor',
    email: 'doctor1@doctor.com',
    url: '/doctorPatient',
    content: (page) => page.getByRole('button', { name: 'Calendario' }),
  },
  {
    role: 'patient',
    email: 'juan@patient.com',
    url: '/patient',
    content: (page) => page.getByRole('heading', { name: '¡Hola Juan' }), // the name comes from the API
  },
]

const login = async (page, email, secret) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(secret)
  await page.getByRole('button', { name: 'Continuar' }).click()
}

// Only on mobile: at 1280 px the admin agenda is wider than the screen (docs/BACKLOG.md).
// Compared with the configured size: on mobile, window.innerWidth grows with the content
const expectNoHorizontalOverflow = async (page) => {
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(contentWidth, 'the page is wider than the screen').toBeLessThanOrEqual(page.viewportSize().width)
}

for (const { role, email, url, content } of roles) {
  test(`redirects the ${role} to ${url} after login`, async ({ page, isMobile }) => {
    await login(page, email, password)

    await expect(page).toHaveURL(url)
    await expect(content(page)).toBeVisible()
    if (isMobile) await expectNoHorizontalOverflow(page)
  })
}

test('shows an error and stays on the login page when the credentials are invalid', async ({ page, isMobile }) => {
  await login(page, 'doctor1@doctor.com', 'wrong-password')

  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL('/login')
  if (isMobile) await expectNoHorizontalOverflow(page)
})
