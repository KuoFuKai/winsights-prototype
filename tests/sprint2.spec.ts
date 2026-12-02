import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('post data and study participation have separate journeys', async ({ page }) => {
  await page.goto('/research')
  const journey = page.getByRole('region', { name: 'A post becomes research only if you say yes.' })
  await expect(journey.getByRole('heading', { level: 3 })).toHaveText(['Post', 'Say yes', 'Coded', 'Studied', 'Shared as groups'])
  await expect(journey.getByText('External results describe groups of at least five.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Decide whether to consent' })).toBeVisible()
})

test('illustrative photos retain their full frame and disclose their origin', async ({ page }) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/', '/community', '/research', '/researchers']) {
      await page.goto(route)
      for (const image of await page.locator('figure:not(.photo-founder) img').all()) {
        await image.scrollIntoViewIfNeeded()
        await expect(image).toBeVisible()
        await expect(image).toHaveCSS('object-fit', 'contain')
        await expect(image).toHaveAccessibleName(/.+/)
        await expect(image.locator('..').getByText('AI-generated illustrative image')).toBeVisible()
      }
    }
  }
})

test('focus is visible and motion is disabled when reduced motion is requested', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toHaveCSS('outline-style', 'solid')
  const section = page.locator('#capabilities')
  await section.scrollIntoViewIfNeeded()
  await expect(section).toHaveCSS('animation-name', 'none')
})

for (const route of ['/', '/community', '/research', '/about', '/privacy', '/researchers', '/contact']) {
  test(`axe smoke check for ${route}`, async ({ page }) => {
    await page.goto(route)
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([])
  })
}
