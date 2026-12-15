import { test, expect } from '@playwright/test'

test('sorts by surname, searches names, and filters groups and favorites', async ({
  page,
}) => {
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page.locator('tbody tr')).toHaveCount(12)
  await expect(page.locator('tbody .contact-name strong')).toHaveText([
    'Ava Bennett',
    'Liam Chen',
    'Sophie Davis',
    'Noah Garcia',
    'Emma Johnson',
    'Oliver Kim',
    'Mia Patel',
    'Ethan Robinson',
    'Isabella Thompson',
    'Lucas Wilson',
    'Amelia Wong',
    'James Young',
  ])
  const search = page.getByRole('searchbox')
  await search.fill('  CHEN liam  ')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody tr')).toContainText('Liam Chen')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await page
    .getByRole('combobox', { name: 'Filter by group' })
    .selectOption('Family')
  await expect(page.locator('tbody tr')).toHaveCount(3)
  await page.goto('/?view=favorites')
  await expect(page.locator('tbody tr')).toHaveCount(4)
  await page.getByRole('button', { name: 'Grid view', exact: true }).click()
  await expect(page.locator('.contact-grid-card')).toHaveCount(4)
  await page.getByRole('searchbox').fill('no-such-contact')
  await expect(
    page.getByRole('heading', { name: 'No familiar faces here… yet' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Clear all filters' }).click()
  await expect(page.locator('.contact-grid-card')).toHaveCount(12)
})

test('creates, edits, reloads, favorites and deletes a contact through routed views', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'New contact', exact: true }).click()
  await page.getByLabel('First name').fill('Alex')
  await page.getByLabel('Last name').fill('Anderson')
  await page
    .getByLabel('Email address', { exact: false })
    .fill('alex@example.com')
  await page.getByLabel('Phone number').fill('(613) 555-0199')
  await page.getByLabel('Company', { exact: true }).fill('Acme')
  await page.getByLabel('Job title').fill('Designer')
  await page.getByLabel('Group', { exact: true }).selectOption('Friends')
  await page.getByLabel('Birthday').fill('2000-05-10')
  await page.getByLabel('Address', { exact: true }).fill('Ottawa')
  await page.getByLabel('Notes', { exact: true }).fill('Likes tea.')
  await page.getByRole('button', { name: 'Save contact' }).click()
  await expect(page).toHaveURL(/\/contacts\/[^/]+$/)
  await expect(
    page.getByRole('heading', { name: 'Alex Anderson' }),
  ).toBeVisible()
  await expect(page.locator('.information-list')).toContainText('May 10, 2000')
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Alex Anderson' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Add to favorites' }).click()
  await expect(
    page.getByRole('button', { name: 'In your favorites' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Edit contact' }).click()
  await page.getByLabel('Last name').fill('Zimmer')
  await page.getByLabel('Notes', { exact: true }).fill('Now prefers coffee.')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('heading', { name: 'Alex Zimmer' })).toBeVisible()
  await expect(page.locator('.notes-content')).toHaveText('Now prefers coffee.')
  await page
    .getByRole('button', { name: 'Delete contact', exact: true })
    .click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Keep contact' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  const detailUrl = page.url()
  await page
    .getByRole('button', { name: 'Delete contact', exact: true })
    .click()
  await page.getByRole('button', { name: 'Yes, delete contact' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('tbody tr')).toHaveCount(12)
  await page.goto(detailUrl)
  await expect(
    page.getByRole('heading', { name: 'This contact isn’t here' }),
  ).toBeVisible()
})

test('required fields prevent invalid writes and pages fit the viewport', async ({
  page,
}) => {
  await page.goto('/contacts/new')
  await page.getByRole('button', { name: 'Save contact' }).click()
  await expect(page).toHaveURL('/contacts/new')
  await expect(page.locator('input:invalid')).toHaveCount(3)
  await page.getByLabel('First name').fill('   ')
  await page.getByLabel('Last name').fill('Test')
  await page
    .getByLabel('Email address', { exact: false })
    .fill('test@example.com')
  await page.getByRole('button', { name: 'Save contact' }).click()
  await expect(page.getByRole('alert')).toHaveText(
    'Please enter a first and last name.',
  )
  for (const route of [
    '/',
    '/contacts/new',
    '/contacts/ava-bennett',
    '/not-a-page',
  ]) {
    await page.goto(route)
    await expect(page.locator('h1,h2').first()).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
  }
})

test('shows a useful empty book and mobile navigation works', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() =>
    localStorage.setItem('gather-preview-contacts-v1', '[]'),
  )
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'No contacts yet' }),
  ).toBeVisible()
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open navigation' }).click()
    await expect(page.locator('.sidebar')).toHaveClass(/sidebar-open/)
    await page
      .getByRole('navigation', { name: 'Contact groups' })
      .getByRole('link', { name: /Friends/ })
      .click()
    await expect(page).toHaveURL(/group=Friends/)
    await expect(page.locator('.sidebar')).not.toHaveClass(/sidebar-open/)
  }
})
