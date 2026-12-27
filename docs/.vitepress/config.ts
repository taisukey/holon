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
// The sidebar is the family's book tree (the Rex-docs shape): a Portal
// link at the very top (the cover), then one chapter per tool in
// family order — keifu · ohgi · holon · keifu-3d · keifu-tui ·
// keifu-balloon · chatmap. The Portal link is rendered by the theme's
// sidebar-nav-before slot (see theme/index.ts), not by an item in
// this data: a linked item here would enter VitePress's flat prev/next
// list and surface as a new-tab "next" pager on every page the
// sidebar does not list. The holon chapter is expanded and holds this
// site's own sections and their pages exactly as before, nested one
// level in; each sibling chapter is collapsed and lists only that
// tool's principal pages (its guide and headline samples, in the
// labels its own sidebar uses), at the version in this sidebar's
// language where one exists.
// Family links carry target: '_self' on the item itself: VPLink honours
// an item's own target over its external-link default, so moving
// between chapters stays in the same tab with no theme override.
const FAM = 'https://taisukey.github.io'
const famPage = (text: string, path: string) => ({
  text,
  link: FAM + path,
  target: '_self'
})
const famChapter = (
  text: string,
  path: string,
  items: ReturnType<typeof famPage>[]
) => ({
  text,
  link: FAM + path,
  target: '_self',
  collapsed: true,
  items
})
const sidebarEn = [
  famChapter('keifu', '/keifu/', [
    famPage('Guide', '/keifu/guide.html'),
    famPage('Grammar', '/keifu/grammar.html'),
    famPage('Converters', '/keifu/converters.html'),
    famPage('Performance', '/keifu/performance.en.html'),
    famPage('Samples', '/keifu/samples.en.html')
  ]),
  famChapter('ohgi', '/ohgi/', [
    famPage('Demo', '/ohgi/demo.en.html'),
    famPage('Showcase', '/ohgi/sample-showcase.en.html'),
    famPage('Meeting sample', '/ohgi/sample-meeting.en.html'),
    famPage('Gauge sample', '/ohgi/sample-gauge.en.html'),
    famPage('Missing values', '/ohgi/docs/missing.en.html')
  ]),
  {
    text: 'holon',
    collapsed: false,
    items: [
      { text: 'Top — README', link: '/' },
      { text: 'Demo', link: '/demo.en.html' },
      { text: 'Photo demo', link: '/demo-photo.en.html' },
      { text: 'Meeting sample', link: '/sample-meeting.en.html' },
      { text: 'Fridge sample', link: '/sample-fridge.en.html' },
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
  },
  famChapter('keifu-3d', '/keifu-3d/index.en.html', [
    famPage('Viewer', '/keifu-3d/proto3d2.en.html'),
    famPage('README', '/keifu-3d/README.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/', [
    famPage('Camp-gear sample', '/keifu-tui/sample-camp-gear.en.html'),
    famPage('Meeting-ledger sample', '/keifu-tui/sample-meeting.en.html'),
    famPage('Missing quantities', '/keifu-tui/docs/missing.html'),
    famPage('Architecture spec', '/keifu-tui/docs/architecture-spec.html'),
    famPage('Measured', '/keifu-tui/docs/measured.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/index.en.html', [
    famPage(
      'Sample: morning standup',
      '/keifu-balloon/sample-standup.en.html'
    ),
    famPage(
      'Sample: family video call',
      '/keifu-balloon/sample-family.en.html'
    ),
    famPage('Playground', '/keifu-balloon/playground.en.html'),
    famPage(
      'Playback from audio',
      '/keifu-balloon/whisper-proto/balloon.en.html'
    ),
    famPage('Embed — the embed player', '/keifu-balloon/EMBED.en.html'),
    famPage('Skin specification', '/keifu-balloon/SKIN.en.html')
  ]),
  famChapter('chatmap', '/chatmap/', [
    famPage('Examples', '/chatmap/examples/'),
    famPage('Chat map (English)', '/chatmap/examples/chat-en.html'),
    famPage('Parts list (English)', '/chatmap/examples/bom-en.html'),
    famPage(
      'Cross-meeting search (English)',
      '/chatmap/sample-meeting-search.en.html'
    ),
    famPage('Quote drawer (English)', '/chatmap/sample-quote-drawer.en.html')
  ])
]
const sidebarJa = [
  famChapter('keifu', '/keifu/index.ja.html', [
    famPage('ガイド', '/keifu/guide.ja.html'),
    famPage('文法', '/keifu/grammar.ja.html'),
    famPage('変換', '/keifu/converters.ja.html'),
    famPage('性能', '/keifu/performance.html'),
    famPage('見本', '/keifu/samples.html')
  ]),
  famChapter('ohgi', '/ohgi/README.ja.html', [
    famPage('デモ（日本語）', '/ohgi/demo.html'),
    famPage('見本帳', '/ohgi/sample-showcase.html'),
    famPage('会議の見本', '/ohgi/sample-meeting.html'),
    famPage('計器の見本', '/ohgi/sample-gauge.html'),
    famPage('欠けの文法', '/ohgi/docs/missing.html')
  ]),
  {
    text: 'holon',
    collapsed: false,
    items: [
      { text: '日本語 README', link: '/README.ja' },
      { text: 'デモ', link: '/demo' },
      { text: '写真デモ', link: '/demo-photo' },
      { text: '会議の見本', link: '/sample-meeting' },
      { text: '冷蔵庫の見本', link: '/sample-fridge' },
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
  },
  famChapter('keifu-3d', '/keifu-3d/', [
    famPage('ビューア', '/keifu-3d/proto3d2.html'),
    famPage('日本語 README', '/keifu-3d/README.ja.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.ja.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/README.ja.html', [
    famPage('キャンプ道具の見本', '/keifu-tui/sample-camp-gear.html'),
    famPage('会議台帳の見本', '/keifu-tui/sample-meeting.html'),
    famPage('欠けの個数', '/keifu-tui/docs/missing.ja.html'),
    famPage('設計仕様', '/keifu-tui/docs/architecture-spec.ja.html'),
    famPage('実測', '/keifu-tui/docs/measured.ja.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/', [
    famPage('見本：朝のスタンドアップ', '/keifu-balloon/sample-standup.html'),
    famPage('見本：家族のビデオ通話', '/keifu-balloon/sample-family.html'),
    famPage('プレイグラウンド', '/keifu-balloon/playground.html'),
    famPage('音声からの再生', '/keifu-balloon/whisper-proto/balloon.html'),
    famPage('埋め込み版の案内', '/keifu-balloon/EMBED.html'),
    famPage('スキン仕様', '/keifu-balloon/SKIN.html')
  ]),
  famChapter('chatmap', '/chatmap/index-ja.html', [
    famPage('作例一覧', '/chatmap/examples/index-ja.html'),
    famPage('チャット地図（日本語）', '/chatmap/examples/chat-ja.html'),
    famPage('部品表（日本語）', '/chatmap/examples/bom-ja.html'),
    famPage('発話の横断検索', '/chatmap/sample-meeting-search.html'),
    famPage('引用ドロワー', '/chatmap/sample-quote-drawer.html')
  ])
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
  { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
  { text: 'Demo', link: '/demo.en.html' },
  { component: 'PlaygroundLink' },
  { text: 'studiotico.com', link: 'https://studiotico.com' }
]
const navJa = [
  { text: 'ホーム', link: 'https://taisukey.github.io/', target: '_self' },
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
  // Body links into the family (anything under taisukey.github.io)
  // open in the same tab. VitePress's link plugin adds target="_blank"
  // to every external link that carries no target yet, and its client
  // router leaves any link that HAS a target attribute alone -- so
  // pre-setting target="_self" on family links before that rule
  // renders them gives same-tab navigation with no router hijack.
  // Links anywhere else keep the default new-tab behaviour.
  markdown: {
    config(md) {
      const renderLinkOpen = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const href = token.attrGet('href') ?? ''
        if (
          href === 'https://taisukey.github.io' ||
          href.startsWith('https://taisukey.github.io/')
        ) {
          token.attrSet('target', '_self')
        }
        return renderLinkOpen
          ? renderLinkOpen(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }
    }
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
      { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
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
