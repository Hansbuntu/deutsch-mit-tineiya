import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Builds dist/sw.js from src/service-worker.js with this build's file list
 * baked in (so every screen works offline), and dist/audio-manifest.json
 * listing every pronunciation clip (for "Save all audio" on the Progress page).
 */
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    writeBundle(options, bundle) {
      const outDir = options.dir ?? 'dist'
      const clips = readdirSync('public/audio').filter((file) => file.endsWith('.mp3')).sort()
      writeFileSync(join(outDir, 'audio-manifest.json'), JSON.stringify(clips))

      // Vite can remove a chunk after generateBundle. Precache only files actually written.
      const built = Object.keys(bundle).filter((file) => !file.endsWith('.map') && existsSync(join(outDir, file)))
      const icons = readdirSync('public/icons').map((file) => `icons/${file}`)
      const shell = ['./', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'audio-manifest.json', ...icons]
      const precache = [...new Set([...shell, ...built])].sort()
      const template = readFileSync('src/service-worker.js', 'utf8')
      // Changes whenever a built file or the worker itself changes, so browsers pick up the new worker.
      const hash = createHash('sha256').update(precache.join('\n')).update(template).update(clips.join())
      for (const path of ['index.html', 'public/manifest.webmanifest', 'public/favicon.svg', ...icons.sort().map((file) => `public/${file}`)]) {
        hash.update(readFileSync(path))
      }
      const version = hash.digest('hex').slice(0, 12)
      const source = template
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(precache))
      writeFileSync(join(outDir, 'sw.js'), source)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), serviceWorker()],
})
