import { defineConfig, fontProviders } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://dthrcrpz.dev',
  integrations: [sitemap()],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Gloock',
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
