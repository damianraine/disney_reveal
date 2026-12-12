import { chromium } from 'playwright'

const baseUrl = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:4173'

const viewports = {
  phone: { width: 390, height: 844 },
  tv: { width: 1920, height: 1080 },
}

for (const [label, viewport] of Object.entries(viewports)) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(baseUrl, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).waitFor({ timeout: 8000 })
  const count = await page.getByRole('button').count()
  if (count < 1) {
    throw new Error(`${label}: no buttons (errors: ${errors.join('; ')})`)
  }
  console.log(`${label}: OK — ${count} button(s), errors: ${errors.length}`)
  await browser.close()
}

console.log('headless-buttons-check passed')