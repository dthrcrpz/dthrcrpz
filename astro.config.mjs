import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import { loadEnv } from 'vite'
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

export default defineConfig({
  site: 'https://dthrcrpz.dev',
  // one small page, so skip the extra css request
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap(), emailjsCheck],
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
