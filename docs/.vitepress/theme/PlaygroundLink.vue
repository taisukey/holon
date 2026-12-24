<template>
  <a
    :href="href"
    target="_blank"
    rel="noreferrer"
    class="vp-external-link-icon lang-nav-playground"
    :class="screenMenu ? 'screen' : 'bar'"
    @click="closeScreen?.()"
    ><span>{{ text }}</span></a
  >
</template>
<script setup lang="ts">
import { computed, inject } from 'vue'
import { useData } from 'vitepress'

defineProps<{ screenMenu?: boolean }>()

const { page, theme } = useData()
const closeScreen = inject<(() => void) | null>('close-screen', null)

// Nav item for the Playground, whose pair (playground.html JA /
// playground.en.html EN) lives outside VitePress as a static page.
// The full-URL form stays, so the VitePress router does not intercept
// it; which of the pair is linked follows the current page's language,
// read from theme.langMap the same way PairLink reads it — a computed
// on the reactive page data, so SPA navigation re-picks the language
// and SSG renders each page with its own language's link.
type LangMap = Record<string, { en?: string; ja?: string }>

const lang = computed<'en' | 'ja'>(() => {
  const rel = page.value.relativePath
  const t = theme.value as {
    langMap?: LangMap
    sourceMap?: Record<string, string>
  }
  const servedRel = t.sourceMap?.[rel] ?? rel
  let found: 'en' | 'ja' = 'en'
  outer: for (const langs of Object.values(t.langMap ?? {})) {
    for (const l of ['en', 'ja'] as const) {
      if (langs[l] === servedRel || langs[l] === rel) {
        found = l
        break outer
      }
    }
  }
  return found
})

const href = computed(() =>
  lang.value === 'en'
    ? 'https://taisukey.github.io/holon/playground.en.html'
    : 'https://taisukey.github.io/holon/playground.html'
)

// The label follows the same resolution: Japanese pages get the
// katakana form プレイグラウンド (the site's Japanese pages name the
// destination only in English, so there is no site wording to reuse).
const text = computed(() =>
  lang.value === 'ja' ? 'プレイグラウンド' : 'Playground'
)
</script>
