import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(__dirname, '..', '..', 'docs', 'screenshots')
const baseUrl = process.env.SCREENSHOT_BASE_URL ?? 'http://127.0.0.1:4173'

const steps = [
  'welcome',
  'password',
  'q1',
  'q2',
  'q3',
  'wait',
  'video',
]

const viewports = {
  tv: { width: 1920, height: 1080 },
  phone: { width: 390, height: 844 },
}

await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()

for (const [label, viewport] of Object.entries(viewports)) {
  const context = await browser.newContext({ viewport })
  const page = await context.newPage()

  for (const step of steps) {
    await page.goto(baseUrl, { waitUntil: 'networkidle' })
    await page.evaluate((s) => {
      localStorage.setItem('secret-surprise-progress-v1', s)
    }, step)
    await page.reload({ waitUntil: 'networkidle' })
    await page.waitForTimeout(600)
    const file = path.join(outDir, `${label}-${step}.png`)
    await page.screenshot({ path: file, fullPage: false })
    console.log('wrote', file)
  }

  await context.close()
}

await browser.close()