<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { page } = useData()

// Filename-pair language scheme (no locale routing, URLs unchanged).
// holon: the bare stem is Japanese, the .en stem is English —
// demo-photo.md (JA) <-> demo-photo.en.md (EN),
// sample-meeting.md (JA) <-> sample-meeting.en.md (EN).
// The entrance is the exception: index.md (EN, the README face) <-> README.ja.md (JA).
// Pages without a pair (demo, the docs/ guides) do not use this component.
const pair = computed(() => {
  const rel = page.value.relativePath
  if (rel === 'index.md') return { current: 'en' as const, href: withBase('/README.ja.html') }
  if (rel === 'README.ja.md') return { current: 'ja' as const, href: withBase('/index.html') }
  const en = rel.match(/^(.*)\.en\.md$/)
  if (en) return { current: 'en' as const, href: withBase('/' + en[1] + '.html') }
  const bare = rel.replace(/\.md$/, '')
  return { current: 'ja' as const, href: withBase('/' + bare + '.en.html') }
})
</script>

<template>
  <p class="pair-link">
    <template v-if="pair.current === 'en'"><b>English</b> · <a :href="pair.href">日本語</a></template>
    <template v-else><a :href="pair.href">English</a> · <b>日本語</b></template>
  </p>
</template>
