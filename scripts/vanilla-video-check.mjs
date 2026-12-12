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
  { label: 'phone-portrait', width: 390, height: 844 },
  { label: 'phone-landscape', width: 844, height: 390 },
  { label: 'tv-1080p', width: 1920, height: 1080 },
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

async function reachVideo(page) {
  await page.goto(`${baseUrl}/?e2e=1`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).click()
  await page.locator('#pw-input').fill('MICKEY')
  await page.getByRole('button', { name: /submit/i }).click()
  await page.getByRole('button', { name: 'Football' }).click()
  await page.getByRole('button', { name: /tickles in the middle/i }).click()
  await page.getByRole('button', { name: /^Ed$/ }).click()
  await page.getByRole('button', { name: /play the message/i }).click()
  await page.locator('#video-layer:not([hidden])').waitFor({ timeout: 8000 })
  await page.locator('#video-stage').waitFor()
}

async function runViewport(label, viewport) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))

  await reachVideo(page)
  const stage = page.locator('#video-stage')
  await page.waitForTimeout(350)

  let paused = await page.evaluate(() => document.getElementById('reveal-video').paused)
  if (!paused) {
    await stage.click()
    paused = await page.evaluate(() => document.getElementById('reveal-video').paused)
  }
  if (!paused) {
    throw new Error(`${label}: could not pause video with tap`)
  }

  await stage.click()
  if (await page.evaluate(() => document.getElementById('reveal-video').paused)) {
    throw new Error(`${label}: expected play after tap while paused`)
  }

  await stage.click()
  if (!(await page.evaluate(() => document.getElementById('reveal-video').paused))) {
    throw new Error(`${label}: expected pause after second tap (double-toggle)`)
  }

  await page.evaluate(() => {
    const v = document.getElementById('reveal-video')
    v.pause()
    v.currentTime = 1.2
  })
  await page.getByRole('button', { name: 'Replay' }).click()
  await page.waitForTimeout(250)
  const replayState = await page.evaluate(() => {
    const v = document.getElementById('reveal-video')
    return { currentTime: v.currentTime, paused: v.paused }
  })
  if (replayState.currentTime > 0.35) {
    throw new Error(`${label}: replay did not reset currentTime (${replayState.currentTime})`)
  }
  if (replayState.paused) {
    throw new Error(`${label}: replay should start playing`)
  }

  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /confirm/i }).waitFor({ timeout: 8000 })
  const onWelcome = await page.getByText('Welcome, brave explorers!').isVisible()
  if (!onWelcome) {
    throw new Error(`${label}: reload should return to welcome screen`)
  }

  if (errors.some((e) => e.includes('AbortError'))) {
    throw new Error(`${label}: AbortError surfaced: ${errors.join('; ')}`)
  }

  console.log(`${label}: OK`)
  await browser.close()
}

const ownServer = !process.env.TEST_BASE_URL
let server
if (ownServer) {
  server = await startStaticServer()
}

try {
  for (const vp of viewports) {
    await runViewport(vp.label, { width: vp.width, height: vp.height })
  }
  console.log('vanilla-video-check passed')
} finally {
  if (server) {
    server.close()
  }
}