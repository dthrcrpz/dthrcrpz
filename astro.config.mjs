import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { loadEnv } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { csp } from './src/scripts/csp.js'
import { missingEmailjs } from './src/scripts/env.js'

// the contact form can't send without these, so shout about it at build time
const emailjsCheck = {
  name: 'emailjs-check',
  hooks: {
    'astro:build:done': ({ logger }) => {
      const missing = missingEmailjs({ ...loadEnv('production', process.cwd(), 'PUBLIC_'), ...process.env })
      if (missing.length) logger.warn(`contact form won't send, missing ${missing.join(', ')} (see .env.example)`)
    },
  },
}

// the csp lists a hash per inline script and style, so refresh it in firebase.json on every build
const cspHeader = {
  name: 'csp-header',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const config = JSON.parse(readFileSync('firebase.json', 'utf8'))
      const header = config.hosting.headers.flatMap(h => h.headers).find(h => h.key === 'Content-Security-Policy')
      header.value = csp(['index.html', '404.html'].map(p => readFileSync(new URL(p, dir), 'utf8')))
      writeFileSync('firebase.json', JSON.stringify(config, null, 2) + '\n')
    },
  },
}

export default defineConfig({
  site: 'https://dthrcrpz.dev',
  // one small page, so skip the extra css request
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap(), emailjsCheck, cspHeader],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Young Serif',
      cssVariable: '--display',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Public Sans',
      cssVariable: '--body',
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.local(),
      name: 'Comic Code',
      cssVariable: '--mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/ComicCodeLigatures-Regular.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/ComicCodeLigatures-SemiBold.woff2'], weight: 600, style: 'normal' },
        ],
      },
    },
  ],
})
