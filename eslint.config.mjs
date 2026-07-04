// Nuxt-generated flat config. Customise rules by passing overrides to withNuxt().
// See https://eslint.nuxt.com
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // Idiomatic `catch (e: any)` and Nuxt runtimeConfig casts — surface, don't block.
    '@typescript-eslint/no-explicit-any': 'warn',
    // The codebase deliberately favours compact one-liners.
    '@stylistic/max-statements-per-line': 'off',
    // MarkdownRenderer needs v-html to render parsed markdown output.
    'vue/no-v-html': 'off',
  },
})
