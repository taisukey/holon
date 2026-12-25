import { defineConfig } from 'vitepress'
import { readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// holon Pages, built with VitePress.
// Language scheme: filename pairs, no locale routing —
// demo-photo.md -> demo-photo.html (JA), demo-photo.en.md -> demo-photo.en.html (EN),
// so every URL stays exactly as it was before the migration.

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// The repo's own docs (csv-format / logo / measured) sit at the root
// of this VitePress tree; rewrites keep their pages at their
// long-standing /docs/ URLs without moving the source files.
const REWRITES: Record<string, string> = {
  'csv-format.md': 'docs/csv-format.md',
  'logo.md': 'docs/logo.md',
  'measured.md': 'docs/measured.md',
  'csv-format.ja.md': 'docs/csv-format.ja.md',
  'logo.ja.md': 'docs/logo.ja.md',
  'measured.ja.md': 'docs/measured.ja.md'
}
const servedPath = (rel: string) => REWRITES[rel] ?? rel

// --- language pair map ---------------------------------------------------
// A page's language is derived from the actual set of source files,
// never from the filename alone: the bare stem is Japanese when it has
// an ".en" sibling, English otherwise. Two explicit exceptions, both
// documented in the old PairLink: the entrance pair spans two stems
// (index.md is the English README face, README.ja.md its Japanese
// pair), and demo.md was a Japanese-only page until its English
// pair (demo.en.md) was added on 2026-12-24.
// Values in the map are served paths (rewrites applied), so PairLink
// links and sidebar keys use the URLs the pages are actually on.
// PairLink reads this map to offer only the languages a page exists in.
const EXCLUDED_DIRS = new Set(['public', '.vitepress', 'node_modules'])
const LANG_OVERRIDE: Record<string, 'en' | 'ja'> = { demo: 'ja' }

function scanMarkdown(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (EXCLUDED_DIRS.has(name)) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) scanMarkdown(full, out)
    else if (name.endsWith('.md'))
      out.push(relative(srcDir, full).split('\\').join('/'))
  }
  return out
}

type LangMap = Record<string, { en?: string; ja?: string }>
const langMap: LangMap = {}
const bareFiles: string[] = []
for (const rel of scanMarkdown(srcDir)) {
  const suffixed = rel.match(/^(.*)\.(ja|en)\.md$/)
  if (suffixed) {
    ;(langMap[suffixed[1]] ??= {})[suffixed[2] as 'en' | 'ja'] =
      servedPath(rel)
  } else {
    bareFiles.push(rel)
  }
}
for (const rel of bareFiles) {
  const stem = rel.replace(/\.md$/, '')
  const entry = (langMap[stem] ??= {})
  // A bare file next to a ".en" sibling is the Japanese page; a bare
  // file with no pair is English unless overridden above (demo).
  if (entry.en && !entry.ja) entry.ja = servedPath(rel)
  else if (!entry.en && !entry.ja) {
    entry[LANG_OVERRIDE[stem] ?? 'en'] = servedPath(rel)
  } else if (!entry.en) {
    entry.en = servedPath(rel)
  }
}
// The entrance exception: index.md (EN) and README.ja.md (JA) are one
// pair across two stems. Fold them into a single entry so the switcher
// offers both on both pages; the sidebar keys below are generated from
// the entry's values, so both URLs still resolve to their sidebars.
if (langMap['index']?.en && langMap['README']?.ja) {
  langMap['index'].ja = langMap['README'].ja
  delete langMap['README']
}

// PairLink matches page.relativePath (a source path) against the map's
// served paths; this source -> served table bridges the rewritten docs.
const sourceMap: Record<string, string> = { ...REWRITES }

// --- per-language sidebars -----------------------------------------------
// The same sections and items as the old single sidebar, split by
// language: a page lists only pages of its own language. The Docs
// section links to English pages (those pages have no Japanese pair);
// the Japanese sidebar carries it too, labelled Docs（英語）.
// VitePress resolves the multi-sidebar object by '/'-segment count and,
// among keys of equal length, in config order (first prefix match wins),
// so keys are emitted longest-first within each segment group: suffixed
// keys ('/demo-photo.en') precede the bare stem keys they would also
// prefix-match, and '/demo-photo' precedes '/demo'.
const sidebarEn = [
  {
    text: 'holon',
    items: [
      { text: 'Top — README', link: '/' },
      { text: 'Demo', link: '/demo.en.html' },
      { text: 'Photo demo', link: '/demo-photo.en.html' },
      { text: 'Meeting sample', link: '/sample-meeting.en.html' },
      { text: 'Fridge sample', link: '/sample-fridge.en.html' }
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
const sidebarJa = [
  {
    text: 'holon',
    items: [
      { text: '日本語 README', link: '/README.ja' },
      { text: 'デモ', link: '/demo' },
      { text: '写真デモ', link: '/demo-photo' },
      { text: '会議の見本', link: '/sample-meeting' },
      { text: '冷蔵庫の見本', link: '/sample-fridge' }
    ]
  },
  {
    text: 'ドキュメント',
    items: [
      { text: 'CSV形式', link: '/docs/csv-format.ja' },
      { text: '実測の記録', link: '/docs/measured.ja' },
      { text: 'ロゴ', link: '/docs/logo.ja' },
      { text: 'アクセシビリティ', link: '/ACCESSIBILITY.ja' },
      { text: '変更履歴', link: '/CHANGELOG.ja' },
      { text: 'セキュリティ', link: '/SECURITY.ja' }
    ]
  }
]

const sidebarByKey: Record<string, typeof sidebarEn> = {}
{
  const entries: [string, typeof sidebarEn][] = []
  for (const langs of Object.values(langMap)) {
    if (langs.en) entries.push(['/' + langs.en.replace(/\.md$/, ''), sidebarEn])
    if (langs.ja) entries.push(['/' + langs.ja.replace(/\.md$/, ''), sidebarJa])
  }
  // The entrance's route is '/', which no stem key prefix-matches; the
  // bare '/' key is its catch-all and sorts last (fewest segments).
  entries.push(['/', sidebarEn])
  entries.sort((a, b) => {
    const seg = b[0].split('/').length - a[0].split('/').length
    return seg !== 0 ? seg : b[0].length - a[0].length
  })
  for (const [key, sidebar] of entries) sidebarByKey[key] = sidebar
}

// --- per-language nav ------------------------------------------------------
// The top nav is a single global array in VitePress, so the per-language
// variants live here as custom fields and LangNav.vue (theme) swaps
// theme.nav reactively by the current page's language. Only the labels
// differ: Japanese pages get Japanese labels — Demo is the site's own
// word デモ (the Japanese sidebar's wording), Home takes the plain
// katakana form ホーム. The Playground item is a component in both
// variants: it resolves its own label and target per page language.
// Demo has an English pair (demo.en.md), so the English nav targets
// /demo.en.html and the Japanese nav /demo.html; the plain `nav`
// in themeConfig below stays as the fallback for pages the pair map
// does not cover (e.g. the 404 page).
const navEn = [
  { text: 'Home', link: 'https://taisukey.github.io/' },
  { text: 'Demo', link: '/demo.en.html' },
  { component: 'PlaygroundLink' },
  { text: 'studiotico.com', link: 'https://studiotico.com' }
]
const navJa = [
  { text: 'ホーム', link: 'https://taisukey.github.io/' },
  { text: 'デモ', link: '/demo.html' },
  { component: 'PlaygroundLink' },
  { text: 'studiotico.com', link: 'https://studiotico.com' }
]

// --- per-page language -----------------------------------------------------
// One resolver for every language-driven surface: the served path of a
// page (sourceMap two-stage match, exactly as PairLink / LangNav do it)
// looked up in langMap. Returns undefined for pages the pair map does
// not cover (e.g. the 404 page), which keep the English default.
function pageLang(rel: string): 'en' | 'ja' | undefined {
  const servedRel = sourceMap[rel] ?? rel
  for (const langs of Object.values(langMap)) {
    if (langs.en === servedRel || langs.en === rel) return 'en'
    if (langs.ja === servedRel || langs.ja === rel) return 'ja'
  }
  return undefined
}

export default defineConfig({

  // Replace the default theme's sidebar with a copy whose
  // visually-hidden aria label follows the page language
  // (see theme/VPSidebar.vue and theme/page-lang.ts).
  vite: {
    resolve: {
      alias: [
        {
          find: /^.*\/VPSidebar\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/VPSidebar.vue', import.meta.url)
          )
        }
      ]
    }
  },
  base: '/holon/',
  title: 'holon',
  description: 'keifu-family tree explorer: any part becomes the whole — one file, 13.7 KB gzipped, BOM rows, CSV and the keifu grammar in. Zero dependencies.',
  // Markdown under public/ is verbatim cargo (it preserves the .md
  // URLs), never a page source.
  srcExclude: ['public/**/*.md'],
  rewrites: REWRITES,
  head: [
    ['link', { rel: 'icon', href: '/holon/logo-proto/F3_favicon.svg', type: 'image/svg+xml' }],
    // Cloudflare Web Analytics — the same beacon (same token) trialled
    // on the portal entrance, in this one place so every built page
    // carries it. The outside static pages (playground) do not.
    ['script', { type: 'module', src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': '{"token": "19c172fd8ada47ccb23fe0aa09e2aa4d"}' }]
  ],
  // Per-page <html lang>: VitePress renders the tag from the single
  // site lang, so transformPageData alone cannot vary it; stamp each
  // page's real language (from pageLang, the pair-map source) onto
  // pageData and rewrite the tag in transformHtml at build time.
  transformPageData(pageData) {
    const lang = pageLang(pageData.relativePath)
    if (lang) return { lang }
  },
  transformHtml(code, _id, ctx) {
    const lang = pageLang(ctx.pageData.relativePath)
    if (lang) return code.replace(/<html lang="[^"]*"/, '<html lang="' + lang + '"')
  },
  themeConfig: {
    logo: { light: '/logo-proto/A3_primary.svg', dark: '/logo-proto/A3_reversed.svg' },
    search: { provider: 'local' },
    // Custom fields: the language pair map and the source -> served
    // path table, built above and read by PairLink.
    langMap,
    sourceMap,
    navEn,
    navJa,
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/' },
      { text: 'Demo', link: '/demo.html' },
      // The Playground pair lives outside VitePress (a static page,
      // full URL so the router does not intercept it); its language
      // follows the current page, so the item is a component that
      // picks playground.html / playground.en.html per page.
      { component: 'PlaygroundLink' },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: sidebarByKey
  }
})
