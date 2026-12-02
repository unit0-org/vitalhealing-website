// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// Fonts are self-hosted from the installed @fontsource packages (latin subset only, which
// covers Spanish). Astro preloads them and generates metric-matched fallbacks (size-adjust,
// ascent/descent overrides), so the swap from fallback to web font causes no layout shift.
/** @param {string} pkg @param {string} name */
const file = (pkg, name) => `./node_modules/@fontsource/${pkg}/files/${name}`;

// https://astro.build/config
export default defineConfig({
  site: 'https://vitalhealingcoaching.com',
  trailingSlash: 'always',
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Libre Baskerville',
      cssVariable: '--font-display',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [file('libre-baskerville', 'libre-baskerville-latin-400-normal.woff2')] },
          { weight: 400, style: 'italic', src: [file('libre-baskerville', 'libre-baskerville-latin-400-italic.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Lato',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: [file('lato', 'lato-latin-400-normal.woff2')] },
          { weight: 700, style: 'normal', src: [file('lato', 'lato-latin-700-normal.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Allura',
      cssVariable: '--font-script',
      fallbacks: ['cursive'],
      options: {
        variants: [{ weight: 400, style: 'normal', src: [file('allura', 'allura-latin-400-normal.woff2')] }],
      },
    },
  ],
});
