import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const apkPath = process.argv[2] || 'dist/disney-reveal.apk'
readFileSync(apkPath)

const listing = execFileSync('unzip', ['-l', apkPath], { encoding: 'utf8' })
const assetMp4 = listing
  .split('\n')
  .filter((line) => /assets\/.*\.mp4/i.test(line))

if (assetMp4.length > 0) {
  console.error('WebView assets must not ship reveal mp4:\n', assetMp4.join('\n'))
  process.exit(1)
}

const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT
const aapt =
  process.env.AAPT ||
  (sdk
    ? path.join(sdk, 'build-tools', '35.0.0', 'aapt')
    : 'aapt')

if (existsSync(aapt)) {
  const resources = execFileSync(aapt, ['dump', 'resources', apkPath], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  if (!resources.includes('raw/reveal')) {
    console.error('APK must include res/raw/reveal')
    process.exit(1)
  }
} else {
  const binary = readFileSync(apkPath)
  if (!binary.includes(Buffer.from('raw/reveal'))) {
    console.error('APK must include raw/reveal (aapt not available for detailed check)')
    process.exit(1)
  }
}

console.log('verify-apk-reveal: OK — raw/reveal in APK, no mp4 in WebView assets')