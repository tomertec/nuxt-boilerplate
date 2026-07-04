<script setup lang="ts">
const title = ref('My Custom Page')
const description = ref('A page demonstrating dynamic SEO meta tags.')

useSeoMeta({
  title: () => `${title.value} — Nuxt Boilerplate`,
  ogTitle: () => `${title.value} — Nuxt Boilerplate`,
  description: () => description.value,
  ogDescription: () => description.value,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <PageHeader title="SEO Meta" />
    <div class="px-6 py-5 max-w-2xl space-y-6">
      <div class="rounded-xl p-5 bg-card space-y-4">
        <h2 class="text-section-title mb-2">
          Dynamic Meta Tags
        </h2>
        <p class="text-[12px] text-body mb-4">
          Edit the fields below — the page's <code
            class="text-[11px] font-mono px-1 py-0.5 rounded"
            style="background: var(--badge-subtle-bg);"
          >&lt;head&gt;</code> meta tags update reactively.
        </p>

        <div class="field-group">
          <label class="field-label">Page Title</label>
          <input
            v-model="title"
            class="field-input"
            placeholder="Page title..."
          >
        </div>
        <div class="field-group">
          <label class="field-label">Description</label>
          <textarea
            v-model="description"
            class="field-textarea"
            rows="2"
            placeholder="Meta description..."
          />
        </div>
      </div>

      <!-- Preview card -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-3">
          Search Result Preview
        </h2>
        <div
          class="rounded-lg p-4"
          style="background: var(--surface-inset);"
        >
          <div
            class="text-[16px] font-medium mb-1"
            style="color: var(--accent);"
          >
            {{ title }} — Nuxt Boilerplate
          </div>
          <div
            class="text-[12px] mb-1"
            style="color: var(--success);"
          >
            https://example.com/demo/seo
          </div>
          <div
            class="text-[13px]"
            style="color: var(--text-secondary);"
          >
            {{ description }}
          </div>
        </div>
      </div>

      <!-- OG Preview -->
      <div class="rounded-xl p-5 bg-card">
        <h2 class="text-section-title mb-3">
          Open Graph Preview
        </h2>
        <div
          class="rounded-lg overflow-hidden"
          style="border: 1px solid var(--border-default);"
        >
          <div
            class="h-32 flex items-center justify-center"
            style="background: var(--surface-inset);"
          >
            <UIcon
              name="i-lucide-image"
              class="size-10"
              style="color: var(--text-disabled);"
            />
          </div>
          <div
            class="p-3"
            style="background: var(--surface-raised);"
          >
            <div
              class="text-[10px] uppercase tracking-wider mb-1"
              style="color: var(--text-disabled);"
            >
              example.com
            </div>
            <div
              class="text-[14px] font-medium mb-0.5"
              style="color: var(--text-primary);"
            >
              {{ title }} — Nuxt Boilerplate
            </div>
            <div
              class="text-[12px]"
              style="color: var(--text-secondary);"
            >
              {{ description }}
            </div>
          </div>
        </div>
      </div>

      <div
        class="rounded-xl overflow-hidden"
        style="border: 1px solid var(--editor-border);"
      >
        <div
          class="px-4 py-2"
          style="background: var(--surface-raised); border-bottom: 1px solid var(--border-subtle);"
        >
          <span
            class="text-[11px] font-mono"
            style="color: var(--text-tertiary);"
          >Usage</span>
        </div>
        <pre
          class="p-4 text-[13px] leading-relaxed"
          style="background: var(--editor-bg); color: var(--editor-text); min-height: auto; font-family: var(--font-mono);"
        ><code>useSeoMeta({
  title: 'My Page — Nuxt Boilerplate',
  ogTitle: 'My Page — Nuxt Boilerplate',
  description: 'Page description for search engines.',
  ogDescription: 'Page description for social cards.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
})</code></pre>
      </div>
    </div>
  </div>
</template>
