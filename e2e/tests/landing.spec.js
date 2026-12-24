import { expect, test } from '@playwright/test'

const widths = [320, 375, 768, 1024, 1440]

for (const path of ['/', '/download']) {
  test(`${path} fits in every screen and loads its pictures`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(contentWidth, `the page is wider than ${width} px`).toBeLessThanOrEqual(width)
    }

    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0)
    }
    expect(errors).toEqual([])
  })
}

test('the header goes to a section of the landing, also from the install page', async ({ page }, testInfo) => {
  await page.goto('/download')
  if (testInfo.project.name === 'mobile') await page.getByRole('button', { name: 'Abrir menú' }).click()

  await page.getByRole('link', { name: 'Ley Justina' }).click()

  await expect(page).toHaveURL('/#ley')
  await expect(page.getByRole('heading', { name: 'Ley Justina', exact: true })).toBeInViewport()
})

test('the browser can install the app', async ({ page, request }) => {
  await page.goto('/')
  const manifest = await (await request.get(await page.locator('link[rel=manifest]').getAttribute('href'))).json()

  expect(manifest.display).toBe('standalone')
  for (const { src, type } of manifest.icons) {
    const icon = await request.get(src)
    expect(icon.headers()['content-type'], src).toBe(type)
  }
})
