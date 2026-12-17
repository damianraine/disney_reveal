import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.join(__dirname, '..', 'app-www')
const port = Number(process.env.TEST_PORT || 8765)
const baseUrl = process.env.TEST_BASE_URL || `http://127.0.0.1:${port}`

const viewports = [
  { label: 'phone-portrait', width: 390, height: 844, tv: false },
  { label: 'phone-landscape', width: 844, height: 390, tv: false },
  { label: 'tv-960x540', width: 960, height: 540, tv: true },
  { label: 'tv-1280x720', width: 1280, height: 720, tv: true },
  { label: 'tv-1080p', width: 1920, height: 1080, tv: true },
]

const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.mp4': 'video/mp4',
}

function contentType(filePath) {
  return MIME[path.extname(filePath)] || 'application/octet-stream'
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        const urlPath = decodeURIComponent(new URL(req.url || '/', baseUrl).pathname)
        const rel = urlPath === '/' ? '/index.html' : urlPath
        const filePath = path.join(appRoot, rel.replace(/^\/+/, ''))
        if (!filePath.startsWith(appRoot)) {
          res.writeHead(403)
          res.end()
          return
        }
        const body = await readFile(filePath)
        res.writeHead(200, { 'Content-Type': contentType(filePath) })
        res.end(body)
      } catch {
        res.writeHead(404)
        res.end()
      }
    })
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}

async function assertPasswordFits(page, label) {
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).click()
  await page.locator('#pw-input').waitFor({ timeout: 8000 })
  const fit = await page.evaluate(() => {
    var card = document.querySelector('.card')
    if (!card) return { ok: false, reason: 'no card' }
    var rect = card.getBoundingClientRect()
    var vh = window.innerHeight
    var vw = window.innerWidth
    var pad = 4
    return {
      ok:
        rect.top >= -pad &&
        rect.left >= -pad &&
        rect.right <= vw + pad &&
        rect.bottom <= vh + pad,
      bottom: rect.bottom,
      vh: vh,
      top: rect.top,
    }
  })
  if (!fit.ok) {
    throw new Error(
      `${label}: password card overflows viewport (top=${fit.top} bottom=${fit.bottom} vh=${fit.vh})`,
    )
  }
}

async function reachVideoStep(page) {
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).click()
  await page.locator('#pw-input').fill('MICKEY')
  await page.getByRole('button', { name: /submit/i }).click()
  await page.getByRole('button', { name: 'Football' }).click()
  await page.getByRole('button', { name: /tickles in the middle/i }).click()
  await page.getByRole('button', { name: /^Ed$/ }).click()
  await page.getByRole('button', { name: /play the message/i }).click()
  await page.getByRole('button', { name: /play the surprise/i }).waitFor({ timeout: 8000 })
}

async function runViewport(vp) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
  let nativeCalls = 0
  await page.exposeFunction('__e2eNativePlay', () => {
    nativeCalls += 1
  })
  await page.addInitScript(() => {
    window.Android = {
      playReveal() {
        window.__e2eNativePlay()
      },
    }
  })
  if (vp.tv) {
    await page.addInitScript(() => {
      document.documentElement.setAttribute('data-device', 'tv')
    })
  }

  if (vp.label === 'tv-960x540' || vp.label === 'phone-portrait') {
    await assertPasswordFits(page, vp.label)
  }

  await reachVideoStep(page)
  if (nativeCalls < 1) {
    await page.getByRole('button', { name: /play the surprise/i }).click()
    await page.waitForTimeout(120)
  }
  if (nativeCalls < 1) {
    throw new Error(`${vp.label}: expected native play on video step`)
  }

  await page.evaluate(() => {
    if (window.showCountdown) window.showCountdown()
  })
  await page.getByText(/Disney World countdown/i).waitFor({ timeout: 5000 })
  await page.getByText(/\d+ days/).waitFor()

  await page.getByRole('button', { name: /watch the video again/i }).click()
  await page.waitForTimeout(80)
  if (nativeCalls < 2) {
    throw new Error(`${vp.label}: watch the video again should call native player`)
  }

  const videoCount = await page.evaluate(
    () => document.querySelectorAll('video').length,
  )
  if (videoCount !== 0) {
    throw new Error(`${vp.label}: HTML video element should be removed`)
  }

  await page.goto(`${baseUrl}/#countdown`, { waitUntil: 'networkidle' })
  await page.getByText(/Disney World countdown/i).waitFor({ timeout: 8000 })

  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).waitFor({ timeout: 8000 })
  if (!(await page.getByText('Welcome, brave explorers!').isVisible())) {
    throw new Error(`${vp.label}: reload should start at welcome`)
  }

  console.log(`${vp.label}: OK`)
  await browser.close()
}

const ownServer = !process.env.TEST_BASE_URL
let server
if (ownServer) {
  server = await startStaticServer()
}

try {
  for (const vp of viewports) {
    await runViewport(vp)
  }
  console.log('vanilla-video-check passed')
} finally {
  if (server) {
    server.close()
  }
}