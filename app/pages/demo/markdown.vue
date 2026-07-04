<script setup lang="ts">
const content = ref(`# Markdown Renderer Demo

This is a **live preview** of the \`MarkdownRenderer\` component.

## Features

- GitHub Flavored Markdown (GFM)
- Code blocks with syntax highlighting
- Tables, blockquotes, lists
- Styled to match the design system

### Code Example

\`\`\`ts
const toast = useToast()
toast.add({ title: 'Hello!', color: 'success' })
\`\`\`

> Blockquotes are styled with an accent border.

| Feature | Status |
|---------|--------|
| GFM | Done |
| Tables | Done |
| Code | Done |

---

*Edit the text on the left to see live changes.*
`)
</script>

<template>
  <div>
    <PageHeader title="Markdown" />
    <div class="flex h-[calc(100vh-80px)]">
      <div
        class="w-1/2"
        style="border-right: 1px solid var(--border-subtle);"
      >
        <div
          class="px-4 py-2"
          style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[11px] font-mono"
            style="color: var(--text-tertiary);"
          >Editor</span>
        </div>
        <textarea
          v-model="content"
          class="w-full h-full p-4 resize-none outline-none text-[13px]"
          style="background: var(--editor-bg); color: var(--editor-text); line-height: 1.6; font-family: var(--font-mono);"
        />
      </div>
      <div class="w-1/2 overflow-y-auto">
        <div
          class="px-4 py-2"
          style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[11px] font-mono"
            style="color: var(--text-tertiary);"
          >Preview</span>
        </div>
        <div class="p-6">
          <MarkdownRenderer :content="content" />
        </div>
      </div>
    </div>
  </div>
</template>
