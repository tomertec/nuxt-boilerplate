<script setup lang="ts">
import { marked } from 'marked'

const props = defineProps<{
  content: string
}>()

const html = computed(() => {
  return marked.parse(props.content, { breaks: true, gfm: true }) as string
})
</script>

<template>
  <div
    class="prose-custom"
    v-html="html"
  />
</template>

<style scoped>
.prose-custom {
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
}
.prose-custom :deep(h1),
.prose-custom :deep(h2),
.prose-custom :deep(h3) {
  color: var(--text-primary);
  font-family: var(--font-display);
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}
.prose-custom :deep(h1) { font-size: 24px; font-weight: 700; }
.prose-custom :deep(h2) { font-size: 20px; font-weight: 600; }
.prose-custom :deep(h3) { font-size: 16px; font-weight: 600; }
.prose-custom :deep(p) { margin-bottom: 1em; }
.prose-custom :deep(code) {
  font-family: var(--font-mono);
  font-size: 13px;
  background: var(--badge-subtle-bg);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--accent);
}
.prose-custom :deep(pre) {
  background: var(--editor-bg);
  color: var(--editor-text);
  border-radius: 10px;
  padding: 16px;
  overflow-x: auto;
  margin: 1em 0;
}
.prose-custom :deep(pre code) {
  background: none;
  padding: 0;
  color: inherit;
}
.prose-custom :deep(a) {
  color: var(--accent);
  text-decoration: underline;
}
.prose-custom :deep(ul), .prose-custom :deep(ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
}
.prose-custom :deep(li) { margin-bottom: 0.25em; }
.prose-custom :deep(blockquote) {
  border-left: 3px solid var(--accent);
  padding-left: 1em;
  margin: 1em 0;
  color: var(--text-tertiary);
  font-style: italic;
}
.prose-custom :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
}
.prose-custom :deep(th), .prose-custom :deep(td) {
  border: 1px solid var(--border-default);
  padding: 8px 12px;
  text-align: left;
  font-size: 13px;
}
.prose-custom :deep(th) {
  background: var(--surface-raised);
  font-weight: 600;
  color: var(--text-primary);
}
.prose-custom :deep(hr) {
  border: none;
  border-top: 1px solid var(--border-subtle);
  margin: 2em 0;
}
</style>
