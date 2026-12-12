import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const base = process.env.VITE_BASE_PATH ?? '/'
const forApk = base === './'

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      name: 'apk-html-tweaks',
      transformIndexHtml(html) {
        let out = html.replace(/\s+crossorigin(="[^"]*")?/g, '')
        if (forApk) {
          out = out.replace(
            /<link rel="preconnect"[\s\S]*?<link href="https:\/\/fonts\.googleapis\.com[^>]+>\s*/g,
            '',
          )
        }
        return out
      },
    },
  ],
  build: {
    target: ['es2020', 'chrome64', 'safari13'],
    cssTarget: 'chrome64',
  },
})