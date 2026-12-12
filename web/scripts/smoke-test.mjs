import { chromium } from 'playwright'

const baseUrl = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:4173'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })

await page.goto(baseUrl)
await page.getByRole('button', { name: /confirm/i }).click()

await page.getByRole('button', { name: 'Keyboard' }).click()
await page.locator('#secret-password').fill('WRONG')
await page.getByRole('button', { name: 'Submit ✨' }).click()
await page.getByText('Not quite!').waitFor()
await page.waitForTimeout(11000)
await page.locator('#secret-password').fill('mickey ')
await page.getByRole('button', { name: 'Submit ✨' }).click()
await page.getByText("Joey's middle name").waitFor({ timeout: 5000 })

await page.getByRole('button', { name: 'Granddad' }).click()
await page.getByText('Tickets in the middle').waitFor({ timeout: 5000 })
await page.getByRole('button', { name: 'Tickets in the middle' }).click()
await page.getByText('piano teacher').waitFor({ timeout: 5000 })
await page.getByRole('button', { name: 'Ed' }).click()
await page.getByText('Have you all made it here').waitFor({ timeout: 5000 })
await page.getByRole('button', { name: /play the message/i }).click()
await page.getByRole('button', { name: /play reveal/i }).waitFor({ timeout: 8000 })

console.log('Smoke test passed')
await browser.close()