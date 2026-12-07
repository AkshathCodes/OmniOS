import { expect, test, type Page } from '@playwright/test'

function nav(page: Page, label: string) {
  return page
    .getByRole('navigation', { name: 'Dashboard navigation' })
    .getByRole('tab', { name: label, exact: true })
}

test('expands through the island states, operates controls, and respects pinning', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Good morning, Akshath.' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Collapse dashboard' }).click()
  await expect(page.getByRole('main')).toHaveCount(0)

  await page.getByRole('button', { name: 'Open quick controls' }).click()
  await expect(page.getByText('Quick controls', { exact: true })).toBeVisible()
  const panel = (await page.locator('.quick-panel').boundingBox())!
  const footer = (await page.locator('.quick-footer').boundingBox())!
  expect(footer.y + footer.height).toBeLessThanOrEqual(panel.y + panel.height)
  const volume = page.getByRole('slider', { name: 'Demo volume' })
  await volume.fill('45')
  await expect(volume).toHaveValue('45')
  await page.getByRole('button', { name: 'Next demo track' }).click()
  await expect(page.getByText('Afterglow', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Play demo track' }).click()
  await expect(
    page.getByRole('button', { name: 'Pause demo track' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Open full dashboard' }).click()
  await page.getByRole('button', { name: 'Pin dashboard' }).click()
  await page.mouse.click(25, 22)
  await expect(page.getByRole('main', { name: 'Overview' })).toBeVisible()
  await page.getByRole('button', { name: 'Unpin dashboard' }).click()
  await page.mouse.click(25, 22)
  await expect(page.getByRole('main')).toHaveCount(0)

  for (let click = 0; click < 8; click += 1)
    await page.keyboard.press('Control+Alt+o')
  await expect(
    page.getByRole('button', { name: 'Open quick controls' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Open quick controls' }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Open quick controls' }),
  ).toBeFocused()
})

test('searches commands, supports keyboard navigation, and calculates locally', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Good morning, Akshath.' }),
  ).toBeVisible()
  await page.keyboard.press('Control+k')
  const palette = page.getByRole('dialog', { name: 'Command palette' })
  const search = palette.getByRole('textbox', { name: 'Search commands' })
  await expect(search).toBeFocused()
  await search.fill('12 * 8')
  await expect(palette.getByText('96', { exact: true })).toBeVisible()
  await search.fill('omni')
  await search.press('ArrowDown')
  await search.press('Enter')
  await expect(page.getByRole('main', { name: 'Deck' })).toBeVisible()
  await expect(palette).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('main', { name: 'Deck' })).toBeVisible()
})

test('handles a focus timer, notification settings, and preferences after reload', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start focus' }).click()
  await expect(page.getByText('Session in progress')).toBeVisible()
  await expect(page.getByText('24:59', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Pause focus' }).click()
  await expect(page.getByText('Session in progress')).toHaveCount(0)
  await nav(page, 'Settings').click()
  await page.getByRole('button', { name: 'Light', exact: true }).click()
  await page.getByRole('button', { name: 'Mint accent' }).click()
  await page
    .getByRole('combobox', { name: 'Dashboard width' })
    .selectOption('compact')
  await page.getByRole('switch', { name: 'Reduced motion' }).click()
  await page.getByRole('button', { name: 'Preview notification' }).click()
  await expect(page.getByText('ECE 252 starts in 36 minutes')).toBeVisible()
  await page
    .getByRole('button', { name: 'Dismiss island notification' })
    .click()
  await page.getByRole('switch', { name: 'Do Not Disturb' }).click()
  await page.getByRole('button', { name: 'Preview notification' }).click()
  await expect(page.getByText('ECE 252 starts in 36 minutes')).toHaveCount(0)
  await expect(page.getByText('Do Not Disturb is enabled.')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('main', { name: 'Settings' })).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Light', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('button', { name: 'Mint accent' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('switch', { name: 'Reduced motion' }),
  ).toHaveAttribute('aria-checked', 'true')
  await expect(
    page.getByRole('combobox', { name: 'Dashboard width' }),
  ).toHaveValue('compact')
})

test('uses a contextual notification while collapsed and restores the prior state', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'Collapse dashboard' }).click()
  await page.keyboard.press('Control+k')
  await page
    .getByRole('textbox', { name: 'Search commands' })
    .fill('preview class')
  await page.getByRole('textbox', { name: 'Search commands' }).press('Enter')
  await expect(page.getByText('ECE 252 starts in 36 minutes')).toBeVisible()
  await expect(page.getByRole('main')).toHaveCount(0)
  await page.clock.fastForward(7000)
  await expect(page.getByText('ECE 252 starts in 36 minutes')).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Open quick controls' }),
  ).toBeVisible()
})

test('visits each view without runtime errors at mobile size', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  for (const label of [
    'Overview',
    'OmniTutor',
    'Academics',
    'Legion',
    'Deck',
    'Automation',
    'Apps',
    'Settings',
  ]) {
    await nav(page, label).click()
    const main = page.getByRole('main', { name: label, exact: true })
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible()
    const horizontalOverflow = await main.evaluate(
      (element) => element.scrollWidth - element.clientWidth,
    )
    expect(horizontalOverflow, label).toBeLessThanOrEqual(1)
  }
  expect(errors).toEqual([])
})

test('opens the shared academic schedule and persists completed demo assignments', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'View schedule', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Academics', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByText('Introduction to Computer Engineering').first(),
  ).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Academic views' })
    .getByRole('button', { name: /Assignments/ })
    .click()
  await page
    .getByRole('button', { name: 'Mark Problem Set 8 complete' })
    .click()
  await page.getByRole('button', { name: 'Completed', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Mark Problem Set 8 incomplete' }),
  ).toBeVisible()
  await page.reload()
  await page
    .getByRole('navigation', { name: 'Academic views' })
    .getByRole('button', { name: /Assignments/ })
    .click()
  await page.getByRole('button', { name: 'Completed', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Mark Problem Set 8 incomplete' }),
  ).toBeVisible()
})

test('starts a demo tutoring session and keeps typed questions local', async ({
  page,
  baseURL,
}) => {
  const expectedOrigin = new URL(baseURL!).origin
  const unexpectedRequests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== expectedOrigin)
      unexpectedRequests.push(request.url())
  })
  await page.goto('/')
  await nav(page, 'OmniTutor').click()
  await page.getByLabel('TOPIC OR QUESTION').fill('Binary arithmetic')
  await page.getByRole('button', { name: 'Start learning' }).click()
  await expect(page.getByText('Session ready', { exact: true })).toBeVisible()
  await page
    .getByPlaceholder('Ask about a concept…')
    .fill('How do I add two binary numbers?')
  await page.getByRole('button', { name: 'Add question' }).click()
  await expect(
    page.getByText('How do I add two binary numbers?', { exact: true }),
  ).toBeVisible()
  expect(unexpectedRequests).toEqual([])
})

test('edits Deck commands, previews a local rule, and searches the module catalog', async ({
  page,
}) => {
  await page.goto('/')
  await nav(page, 'Deck').click()
  await page.getByTestId('deck-add-command').click()
  await page.getByTestId('deck-pick-tutor').click()
  await page.reload()
  await expect(page.getByTestId('deck-command-tutor')).toBeVisible()
  await page
    .getByTestId('deck-command-tutor')
    .getByRole('button', { name: 'Run' })
    .click()
  await expect(page.getByRole('main', { name: 'OmniTutor' })).toBeVisible()

  await nav(page, 'Automation').click()
  await page.getByTestId('automation-new-rule').click()
  await page.getByTestId('automation-rule-name').fill('Reading break')
  await page.getByRole('button', { name: 'Save rule' }).click()
  const rule = page.getByRole('article').filter({ hasText: 'Reading break' })
  await rule.getByRole('button', { name: 'Run' }).click()
  await expect(page.getByTestId('automation-result')).toContainText(
    'Reading break',
  )
  await rule.getByRole('switch', { name: 'Pause Reading break' }).click()
  await expect(rule.getByRole('button', { name: 'Run' })).toBeDisabled()
  await page.reload()
  await expect(
    rule.getByRole('switch', { name: 'Enable Reading break' }),
  ).toHaveAttribute('aria-checked', 'false')

  await nav(page, 'Apps').click()
  await page.getByTestId('apps-search').fill('unlikely module')
  await expect(page.getByTestId('apps-empty')).toBeVisible()
  await page.getByTestId('apps-search').fill('academics')
  await page
    .getByTestId('app-card-academics')
    .getByRole('button', { name: 'Open' })
    .click()
  await expect(page.getByRole('main', { name: 'Academics' })).toBeVisible()
})

test.describe('scaled desktop with animations', () => {
  test.use({
    viewport: { width: 1120, height: 760 },
    deviceScaleFactor: 1.25,
    reducedMotion: 'no-preference',
  })

  test('keeps the island centered through rapid transitions', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.getByRole('main', { name: 'Overview' })).toBeVisible()
    const surface = page.locator('.shell-surface')
    const initial = (await surface.boundingBox())!
    const centerX = initial.x + initial.width / 2

    await page.getByRole('button', { name: 'Collapse dashboard' }).click()
    for (let index = 0; index < 7; index += 1) {
      await page.keyboard.press('Control+Alt+o')
    }

    await expect(
      page.getByText('Quick controls', { exact: true }),
    ).toBeVisible()
    await expect
      .poll(async () => Math.round((await surface.boundingBox())?.width ?? 0))
      .toBe(568)
    const quick = (await surface.boundingBox())!
    expect(quick.x + quick.width / 2).toBeCloseTo(centerX, 0)
    expect(quick.y).toBeCloseTo(initial.y, 0)
    await page.getByRole('button', { name: 'Open full dashboard' }).click()
    await expect(page.getByRole('main', { name: 'Overview' })).toBeVisible()
    const final = (await surface.boundingBox())!
    expect(final.x + final.width / 2).toBeCloseTo(centerX, 0)
    expect(final.y).toBeCloseTo(initial.y, 0)
    expect(await page.evaluate(() => window.devicePixelRatio)).toBe(1.25)
  })
})

test('moves focus along the workspace tabs and unwinds the shell with Escape', async ({
  page,
}) => {
  await page.goto('/')
  await nav(page, 'Overview').focus()
  await page.keyboard.press('ArrowRight')
  await expect(nav(page, 'OmniTutor')).toBeFocused()
  await expect(nav(page, 'Overview')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')
  await expect(nav(page, 'OmniTutor')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('End')
  await expect(nav(page, 'Settings')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByText('Quick controls', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Open quick controls' }),
  ).toBeFocused()
})
