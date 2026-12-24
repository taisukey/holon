import { defineConfig } from 'vitepress'

// holon Pages, built with VitePress (migration branch).
// Language scheme: filename pairs, no locale routing —
// demo-photo.md -> demo-photo.html (JA), demo-photo.en.md -> demo-photo.en.html (EN),
// so every URL stays exactly as it was before the migration.
export default defineConfig({
  base: '/holon/',
  title: 'holon',
  description: 'keifu-family tree explorer: any part becomes the whole — one file, 13.7 KB gzipped, BOM rows, CSV and the keifu grammar in. Zero dependencies.',
  // Markdown under public/ is verbatim cargo (it preserves the .md
  // URLs), never a page source.
  srcExclude: ['public/**/*.md'],
  // The repo's own docs (csv-format / logo / measured) sit at the root
  // of this VitePress tree; rewrites keep their pages at their
  // long-standing /docs/ URLs without moving the source files.
  rewrites: {
    'csv-format.md': 'docs/csv-format.md',
    'logo.md': 'docs/logo.md',
    'measured.md': 'docs/measured.md'
  },
  head: [
    ['link', { rel: 'icon', href: '/holon/logo-proto/F3_favicon.svg', type: 'image/svg+xml' }],
    // Cloudflare Web Analytics — the same beacon (same token) trialled
    // on the portal entrance, in this one place so every built page
    // carries it. The outside static pages (playground) do not.
    ['script', { type: 'module', src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token": "19c172fd8ada47ccb23fe0aa09e2aa4d"}' }]
  ],
  themeConfig: {
    logo: { light: '/logo-proto/A3_primary.svg', dark: '/logo-proto/A3_reversed.svg' },
    search: { provider: 'local' },
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/' },
      { text: 'Demo', link: '/demo.html' },
      { text: 'Playground', link: '/playground.html' },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: [
      {
        text: 'holon',
        items: [
          { text: 'Top — README', link: '/' },
          { text: '日本語 README', link: '/README.ja' },
          { text: 'デモ', link: '/demo' },
          { text: 'Photo demo', link: '/demo-photo.html' },
          { text: '写真デモ', link: '/demo-photo' },
          { text: 'Meeting sample', link: '/sample-meeting.html' },
          { text: '会議の見本', link: '/sample-meeting' },
          { text: 'Fridge sample', link: '/sample-fridge.html' },
          { text: '冷蔵庫の見本', link: '/sample-fridge' }
        ]
      },
      {
        text: 'Docs',
        items: [
          { text: 'CSV format', link: '/docs/csv-format' },
          { text: 'Measured, not promised', link: '/docs/measured' },
          { text: 'Logo', link: '/docs/logo' },
          { text: 'Accessibility', link: '/ACCESSIBILITY' },
          { text: 'Changelog', link: '/CHANGELOG' },
          { text: 'Security', link: '/SECURITY' }
        ]
      }
    ]
  }
})
