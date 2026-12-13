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

await mkdir(outDir, { recursive: true })
const server = await startStaticServer()
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
await page.getByRole('button', { name: /confirm/i }).click()
await page.locator('.letter-key').first().waitFor({ timeout: 8000 })
const outPath = path.join(outDir, 'firetv-password-screen-1920x1080.png')
await page.screenshot({ path: outPath, fullPage: true })
console.log('Saved', outPath)
await browser.close()
server.close()