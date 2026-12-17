import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { createServer as createHttpServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.join(__dirname, '..', 'app-www')
const outDir = '/opt/cursor/artifacts'
const port = 8777

const SHOTS = [
  { file: 'password-screen-phone-portrait-390x844.png', width: 390, height: 844, tv: false },
  { file: 'password-screen-firetv-960x540.png', width: 960, height: 540, tv: true },
  { file: 'password-screen-firetv-1920x1080.png', width: 1920, height: 1080, tv: true },
]

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' }

function startStaticServer() {
  return new Promise((resolve) => {
    const server = createHttpServer(async (req, res) => {
      try {
        const rel = decodeURIComponent(new URL(req.url || '/', `http://127.0.0.1:${port}`).pathname)
        const filePath = path.join(appRoot, rel === '/' ? '/index.html' : rel)
        const body = await readFile(filePath)
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'text/plain' })
        res.end(body)
      } catch {
        res.writeHead(404)
        res.end()
      }
    })
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

async function assertFits(page) {
  const fit = await page.evaluate(() => {
    var card = document.querySelector('.card')
    var rect = card.getBoundingClientRect()
    return {
      ok:
        rect.top >= -2 &&
        rect.left >= -2 &&
        rect.right <= window.innerWidth + 2 &&
        rect.bottom <= window.innerHeight + 2,
      bottom: rect.bottom,
      vh: window.innerHeight,
    }
  })
  if (!fit.ok) {
    throw new Error(`card overflows (bottom ${fit.bottom} > vh ${fit.vh})`)
  }
}

await mkdir(outDir, { recursive: true })
const server = await startStaticServer()
const browser = await chromium.launch()

for (const shot of SHOTS) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } })
  if (shot.tv) {
    await page.addInitScript(() => {
      document.documentElement.setAttribute('data-device', 'tv')
    })
  }
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).click()
  await page.locator('#pw-input').waitFor({ timeout: 8000 })
  await assertFits(page)
  const outPath = path.join(outDir, shot.file)
  await page.screenshot({ path: outPath })
  console.log('Saved', outPath)
  await page.close()
}

await browser.close()
server.close()