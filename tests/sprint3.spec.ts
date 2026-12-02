import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [1440, 1024, 390]) {
  test(`internal style guide at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/style-guide')
    await expect(page.getByRole('heading', { name: 'Winsights style guide' })).toBeVisible()
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Style guide' })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await expect(page.getByRole('button', { name: 'Community' })).toBeDisabled()
    const question = page.locator('#guide-components summary').last()
    await question.focus()
    await page.keyboard.press('Enter')
    await expect(question.locator('..')).toHaveAttribute('open', '')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([])
  })
}

test('founder story is text-led on both public entry points', async ({ page }) => {
  for (const path of ['/', '/about']) {
    await page.goto(path)
    const story = page.locator('.founder-story')
    await expect(story.getByText(/Winsights centers the experiences/)).toBeVisible()
    await expect(story.locator('img, figure')).toHaveCount(0)
  }
})
