import { expect, test } from '@playwright/test'

const routes = [
  ['/', 'homepage', 'Where social meets science.'],
  ['/community', 'community', 'Find people who understand.'],
  ['/research', 'research', 'Take part in research from home.'],
  ['/about', 'about', 'Families first.'],
  ['/privacy', 'privacy', 'You decide what you share.'],
  ['/researchers', 'researchers', 'Start with lived experience.'],
  ['/contact', 'contact', 'How can we help?'],
] as const

for (const width of [1440, 1024, 390]) {
  for (const [path, name, heading] of routes) {
    test(`${name} at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 960 })
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
      if (width < 1100) {
        await page.getByRole('button', { name: 'Menu' }).click()
        await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const photos = page.locator('figure[data-image-status]')
      for (const photo of await photos.all()) {
        await photo.scrollIntoViewIfNeeded()
        await expect(photo).toHaveAttribute('data-image-status', /ready|missing/)
        if (await photo.getAttribute('data-image-status') === 'missing') {
          await expect(photo.getByText('Photo placeholder')).toBeVisible()
        }
      }
      await page.evaluate(() => window.scrollTo(0, 0))
      if (width === 1440 || (width === 390 && name === 'homepage')) {
        await page.screenshot({ path: testInfo.outputPath(`${name}-${width === 1440 ? 'desktop' : 'mobile'}.png`), fullPage: true })
      }
      if (width === 1440 && name === 'homepage') {
        await page.screenshot({ path: testInfo.outputPath('work-in-progress.png') })
      }
    })
  }
}

test('keyboard navigation, FAQ, and account previews', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  for (const [path] of routes.slice(1)) {
    const link = nav.locator(`a[href="${path}"]`)
    await link.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('main')).toBeFocused()
  }
  const question = page.getByText('Who can join the community?', { exact: true })
  await question.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('Community accounts are for adults aged 18 and over.', { exact: false })).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Community accounts are for adults aged 18 and over.', { exact: false })).toBeHidden()
  await nav.getByRole('link', { name: 'Sign in' }).click()
  await expect(page.getByText('Sign-in is a prototype-only action.', { exact: false })).toBeVisible()
  await nav.getByRole('link', { name: 'Join the community' }).click()
  await expect(page.getByText('Joining is a prototype-only action.', { exact: false })).toBeVisible()
})

test('broken image preserves the frame and shows a labeled fallback', async ({ page }) => {
  let failImage: () => void = () => {}
  const pending = new Promise<void>(resolve => { failImage = resolve })
  await page.route('**/images/hero-family.webp', async route => {
    await pending
    await route.abort()
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const image = page.locator('.photo-hero')
  await expect(image).toHaveAttribute('data-image-status', 'pending')
  const initialFrame = await image.boundingBox()
  failImage()
  await expect(image).toHaveAttribute('data-image-status', 'missing')
  await expect(image.getByText('Photo placeholder')).toBeVisible()
  expect(await image.boundingBox()).toEqual(initialFrame)
})
