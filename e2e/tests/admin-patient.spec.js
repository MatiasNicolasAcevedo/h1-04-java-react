import { expect, test } from '@playwright/test'

test('the admin moves between the sections and adds a patient, who gets the password by email and logs in', async ({ page, request }, testInfo) => {
  // Desktop and mobile share the database: another document and email in each run
  const document = String(10_000_000 + Math.floor(Math.random() * 80_000_000))
  const email = `${testInfo.project.name}-${document}@example.com`

  await page.goto('/login')
  await page.getByLabel('Email').fill('admin1@admin.com')
  await page.getByLabel('Contraseña').fill(process.env.E2E_PASSWORD)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page).toHaveURL('/admin')

  const open = async (section, title) => {
    await page.getByRole('navigation').getByRole('link', { name: section }).click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
  }
  await open('Trasplante', 'Trasplante cruzado')
  await open('Ajustes', 'Ajustes')
  await expect(page.getByText('admin1@admin.com')).toBeVisible()
  await open('Médicos', 'Médicos')
  await expect(page.getByText('doctor1@doctor.com')).toBeVisible()

  await open('Pacientes', 'Pacientes')
  await page.getByRole('button', { name: 'Agregar paciente' }).click()
  await page.getByLabel('Nombre').fill('Paciente')
  await page.getByLabel('Apellido').fill('De Prueba')
  await page.getByLabel('Tipo de documento').selectOption('DNI')
  await page.getByLabel('Número de documento').fill(document)
  await page.getByLabel('Correo electrónico').fill(email)
  await page.getByLabel('Obra social').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Guardar' }).click()

  await expect(page.getByRole('alert')).toContainText('Paciente De Prueba ya tiene su cuenta')
  await page.getByLabel('Buscar paciente por nombre, documento o correo').fill(document)
  await expect(page.getByRole('listitem').filter({ hasText: email })).toContainText(`DNI ${document}`)

  // Mailpit, from docker-compose.yml, keeps the emails
  const mailbox = 'http://localhost:8025/api/v1'
  const { messages } = await (await request.get(`${mailbox}/search?query=to:${email}`)).json()
  const { HTML } = await (await request.get(`${mailbox}/message/${messages[0].ID}`)).json()
  const [, password] = HTML.match(/Contraseña:<\/strong> (.+?)<\/p>/)

  await page.getByRole('button', { name: 'Cerrar sesión' }).filter({ visible: true }).first().click()
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('heading', { name: '¡Hola Paciente De Prueba!' })).toBeVisible()
})
