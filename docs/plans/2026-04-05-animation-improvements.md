# Animation Improvements Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Upgrade the CSS animation system with spring easings, cinematic page transitions, micro-interactions (sidebar, modals, notifications, cards), and ambient visual effects — all CSS-only except minor template tweaks for sidebar crossfade.

**Architecture:** All animation changes live in `app/assets/css/main.css` with three exceptions: (1) `app/app.vue` gets sidebar content transition classes, (2) `app/components/NotificationBell.vue` gets a bell-ring class toggle, (3) `nuxt.config.ts` gets layout transition config. Everything respects `prefers-reduced-motion`. No new dependencies.

**Tech Stack:** CSS custom properties, `@keyframes`, `cubic-bezier()` spring curves, `backdrop-filter`, Tailwind CSS utilities.

---

### Task 1: Spring Easing Variables and Page Transitions

**Files:**
- Modify: `app/assets/css/main.css` (lines 404-423, page transitions section + add easing variables to `:root`)

**Step 1: Add spring easing custom properties to `:root`**

In `app/assets/css/main.css`, add these inside the `:root` block (after the `--noise` line, around line 86):

```css
/* Animation easings */
--ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
--ease-spring-heavy: cubic-bezier(0.16, 1, 0.3, 1);
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
```

**Step 2: Replace page transitions with cinematic scale+blur**

Replace the entire `Page Transitions — Enhanced` section (lines ~404-423) with:

```css
/* ============================================
   Page Transitions — Cinematic
   ============================================ */

.page-enter-active {
  transition:
    opacity 0.3s var(--ease-spring),
    transform 0.3s var(--ease-spring),
    filter 0.3s var(--ease-spring);
}

.page-leave-active {
  transition:
    opacity 0.2s cubic-bezier(0.55, 0, 1, 0.45),
    transform 0.2s cubic-bezier(0.55, 0, 1, 0.45),
    filter 0.2s cubic-bezier(0.55, 0, 1, 0.45);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.985);
  filter: blur(4px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(1.005);
  filter: blur(2px);
}
```

**Step 3: Also add a layout transition** for sidebar ↔ fullscreen page transitions.

In `nuxt.config.ts`, update the `app` section to add `layoutTransition`:

```ts
app: {
  // ... existing head config ...
  pageTransition: { name: 'page', mode: 'out-in' },
  layoutTransition: { name: 'layout', mode: 'out-in' },
},
```

And add to `main.css`, right after the page transition block:

```css
.layout-enter-active,
.layout-leave-active {
  transition:
    opacity 0.25s var(--ease-spring),
    filter 0.25s var(--ease-spring);
}

.layout-enter-from,
.layout-leave-to {
  opacity: 0;
  filter: blur(3px);
}
```

**Step 4: Commit**

```bash
git add app/assets/css/main.css nuxt.config.ts
git commit -m "feat: add spring easings and cinematic page transitions with blur"
```

---

### Task 2: Upgrade Hover Patterns with Spring Curves

**Files:**
- Modify: `app/assets/css/main.css` (hover patterns section, lines ~933-1001)

**Step 1: Replace the entire hover patterns section**

Replace from `/* ============================================ Reusable Hover Patterns — Enhanced */` through `.press-scale:active` with:

```css
/* ============================================
   Reusable Hover Patterns — Sprung
   ============================================ */

.hover-row {
  border: 1px solid transparent;
  transition:
    border-color 0.2s var(--ease-spring),
    background 0.2s var(--ease-spring);
}
.hover-row:hover {
  border-color: var(--border-default);
  background: var(--surface-raised);
}

.hover-card {
  transition:
    border-color 0.3s var(--ease-spring),
    box-shadow 0.3s var(--ease-spring),
    transform 0.3s var(--ease-spring);
}
.hover-card:hover {
  border-color: var(--border-default);
  box-shadow:
    0 4px 20px var(--card-shadow),
    0 0 0 1px var(--border-subtle);
  transform: translateY(-3px) scale(1.005);
}
.hover-card:active {
  transform: translateY(0) scale(0.985);
  transition-duration: 0.12s;
}

.hover-lift {
  transition: all 0.35s var(--ease-spring);
}
.hover-lift:hover {
  transform: translateY(-5px) scale(1.02);
  border-color: var(--border-emphasis) !important;
  box-shadow:
    0 16px 48px var(--card-shadow),
    0 0 0 1px var(--border-subtle);
  background: var(--surface-overlay) !important;
  z-index: 10;
}
.hover-lift:active {
  transform: translateY(-1px) scale(0.99);
  transition-duration: 0.1s;
}

.hover-stat {
  transition:
    border-color 0.25s var(--ease-spring),
    transform 0.3s var(--ease-spring),
    box-shadow 0.3s var(--ease-spring);
}
.hover-stat:hover {
  border-color: var(--border-default);
  transform: translateY(-3px);
  box-shadow:
    0 8px 24px var(--card-shadow),
    0 0 0 1px var(--border-subtle);
}

.hover-bg {
  transition: background 0.2s var(--ease-spring);
}
.hover-bg:hover {
  background: var(--surface-hover);
}

/* Haptic-like press for clickable elements */
.press-scale {
  transition: transform 0.15s var(--ease-bounce);
}
.press-scale:active {
  transform: scale(0.95);
}
```

**Step 2: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: upgrade hover patterns with spring curves and depth"
```

---

### Task 3: Cinematic Stagger Animations with Scale + Blur

**Files:**
- Modify: `app/assets/css/main.css` (stagger section, lines ~1004-1112)

**Step 1: Replace the stagger animations section**

Replace from `/* ============================================ Staggered List Animation — Enhanced */` through the last `.stagger-section` child rule with:

```css
/* ============================================
   Staggered List Animation — Cinematic
   ============================================ */

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.97);
    filter: blur(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

.stagger-item {
  animation: fadeInUp 0.4s var(--ease-spring) both;
}
.stagger-item:nth-child(1) { animation-delay: 0ms; }
.stagger-item:nth-child(2) { animation-delay: 50ms; }
.stagger-item:nth-child(3) { animation-delay: 95ms; }
.stagger-item:nth-child(4) { animation-delay: 135ms; }
.stagger-item:nth-child(5) { animation-delay: 170ms; }
.stagger-item:nth-child(6) { animation-delay: 200ms; }
.stagger-item:nth-child(7) { animation-delay: 225ms; }
.stagger-item:nth-child(8) { animation-delay: 245ms; }
.stagger-item:nth-child(9) { animation-delay: 260ms; }
.stagger-item:nth-child(10) { animation-delay: 275ms; }
.stagger-item:nth-child(11) { animation-delay: 288ms; }
.stagger-item:nth-child(12) { animation-delay: 300ms; }
.stagger-item:nth-child(n + 13) { animation-delay: 310ms; }

/* Content stagger for page sections — parallax depth */
@keyframes sectionReveal {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.98);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

.stagger-section {
  @apply space-y-1;
}

.stagger-section > * {
  animation: sectionReveal 0.5s var(--ease-spring) both;
}
.stagger-section > *:nth-child(1) { animation-delay: 0ms; }
.stagger-section > *:nth-child(2) { animation-delay: 80ms; }
.stagger-section > *:nth-child(3) { animation-delay: 150ms; }
.stagger-section > *:nth-child(4) { animation-delay: 210ms; }
.stagger-section > *:nth-child(5) { animation-delay: 260ms; }
.stagger-section > *:nth-child(6) { animation-delay: 300ms; }
.stagger-section > *:nth-child(7) { animation-delay: 330ms; }
.stagger-section > *:nth-child(n + 8) { animation-delay: 350ms; }
```

**Step 2: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: cinematic stagger animations with scale and blur reveal"
```

---

### Task 4: Modal/Popover Enter Animations

**Files:**
- Modify: `app/assets/css/main.css` (add new section after page transitions)

**Step 1: Add modal and popover animation classes**

Add after the layout transition block (after the page/layout transitions section):

```css
/* ============================================
   Modal & Popover Animations
   ============================================ */

/* Backdrop fade */
[data-state="open"] > [data-overlay] {
  animation: overlayIn 0.25s var(--ease-spring) both;
}
[data-state="closed"] > [data-overlay] {
  animation: overlayOut 0.15s ease both;
}

@keyframes overlayIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes overlayOut {
  from { opacity: 1; }
  to { opacity: 0; }
}

/* Modal content — scale + blur spring */
[data-state="open"] > [role="dialog"],
[data-state="open"] > [data-content] {
  animation: modalIn 0.3s var(--ease-spring) both;
}

[data-state="closed"] > [role="dialog"],
[data-state="closed"] > [data-content] {
  animation: modalOut 0.15s ease both;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.94) translateY(6px);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
    filter: blur(0);
  }
}

@keyframes modalOut {
  from {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
  to {
    opacity: 0;
    transform: scale(0.97) translateY(4px);
  }
}

/* Popover content */
[data-radix-popper-content-wrapper] [data-state="open"] {
  animation: popoverIn 0.2s var(--ease-bounce) both;
}

@keyframes popoverIn {
  from {
    opacity: 0;
    transform: scale(0.92);
    filter: blur(3px);
  }
  to {
    opacity: 1;
    transform: scale(1);
    filter: blur(0);
  }
}
```

**Step 2: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: add spring modal and popover enter animations"
```

---

### Task 5: Notification Bell Ring Animation

**Files:**
- Modify: `app/assets/css/main.css` (add new keyframes)
- Modify: `app/components/NotificationBell.vue` (add wobble class when unread changes)

**Step 1: Add bell-ring keyframes to `main.css`**

Add in the animations area (after the modal section):

```css
/* ============================================
   Notification Bell Micro-interactions
   ============================================ */

@keyframes bellRing {
  0% { transform: rotate(0); }
  15% { transform: rotate(14deg); }
  30% { transform: rotate(-12deg); }
  45% { transform: rotate(8deg); }
  60% { transform: rotate(-5deg); }
  75% { transform: rotate(2deg); }
  100% { transform: rotate(0); }
}

.bell-ring {
  animation: bellRing 0.6s var(--ease-spring) both;
  transform-origin: top center;
}

/* Badge bounce-in */
@keyframes badgeBounceIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.badge-bounce-in {
  animation: badgeBounceIn 0.35s var(--ease-bounce) both;
}
```

**Step 2: Update `NotificationBell.vue`**

In `app/components/NotificationBell.vue`, add a watcher on `unreadCount` that triggers the bell ring.

Add to the `<script setup>` section after the existing refs/composables:

```ts
const bellRinging = ref(false)

watch(unreadCount, (newVal, oldVal) => {
  if (newVal > oldVal) {
    bellRinging.value = true
    setTimeout(() => { bellRinging.value = false }, 700)
  }
})
```

In the template, find the `<UIcon name="i-lucide-bell"` element and add the dynamic class:

Change:
```html
<UIcon name="i-lucide-bell" class="size-4" />
```

To:
```html
<UIcon name="i-lucide-bell" class="size-4" :class="{ 'bell-ring': bellRinging }" />
```

And on the unread badge `<span>`, add the bounce class:

Change:
```html
<span
  v-if="unreadCount > 0"
  class="absolute -top-0.5 -right-0.5 size-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
  style="background: var(--error);"
>
```

To:
```html
<span
  v-if="unreadCount > 0"
  class="absolute -top-0.5 -right-0.5 size-4 rounded-full text-[9px] font-bold flex items-center justify-center text-white badge-bounce-in"
  style="background: var(--error);"
>
```

**Step 3: Commit**

```bash
git add app/assets/css/main.css app/components/NotificationBell.vue
git commit -m "feat: add bell-ring wobble and badge bounce micro-interactions"
```

---

### Task 6: Card Appear Animation and Color Swatch Spring

**Files:**
- Modify: `app/assets/css/main.css` (add card-appear keyframes, update color-picker transitions)

**Step 1: Add card-appear animation**

Add after the notification bell section:

```css
/* ============================================
   Card Appear — Spring Pop
   ============================================ */

@keyframes cardAppear {
  from {
    opacity: 0;
    transform: scale(0.92) translateY(8px);
    filter: blur(4px);
  }
  60% {
    opacity: 1;
    transform: scale(1.015) translateY(-2px);
    filter: blur(0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
    filter: blur(0);
  }
}

.card-appear {
  animation: cardAppear 0.4s var(--ease-spring) both;
}
```

**Step 2: Upgrade color swatch transitions**

Replace the existing `.color-picker__swatch` transition block (lines ~706-741) with:

```css
.color-picker__swatch {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition:
    transform 0.3s var(--ease-bounce),
    box-shadow 0.3s var(--ease-spring),
    border-color 0.2s var(--ease-spring);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  outline: none;
  padding: 0;
}

.color-picker__swatch:hover {
  transform: scale(1.2);
  box-shadow: 0 0 12px var(--swatch-glow, rgba(255, 255, 255, 0.15));
}

.color-picker__swatch--active {
  border-color: var(--swatch-ring);
  box-shadow:
    0 0 0 2px var(--surface-base),
    0 0 16px var(--swatch-glow, var(--swatch-ring));
  transform: scale(1.15);
}

.color-picker__swatch:focus-visible {
  box-shadow:
    0 0 0 2px var(--surface-base),
    0 0 0 4px var(--accent);
}
```

**Step 3: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: add card-appear animation and spring color swatches"
```

---

### Task 7: Sidebar Collapse Animation

**Files:**
- Modify: `app/app.vue` (add transition classes for sidebar content)

**Step 1: Upgrade sidebar content transitions**

In `app/app.vue`, update the sidebar `<aside>` element. The existing `transition-all duration-300` class handles width. We need to add content crossfade.

Find the brand section (the `<template v-if="!sidebarCollapsed">` around line 118). Wrap the text content in a transition:

Replace lines 118-130 (the brand inner content):

```html
<template v-if="!sidebarCollapsed">
  <div
    class="size-7 rounded-lg flex items-center justify-center relative shrink-0"
    style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
  >
    <UIcon name="i-lucide-layers" class="size-3.5" style="color: var(--accent);" />
  </div>
  <div class="flex-1 flex flex-col min-w-0">
    <span class="text-[12px] font-semibold tracking-tight" style="color: var(--text-primary); font-family: var(--font-display);">
      Nuxt Boilerplate
    </span>
  </div>
</template>
```

With:

```html
<Transition name="sidebar-content">
  <div v-if="!sidebarCollapsed" class="flex items-center gap-2.5 flex-1 min-w-0">
    <div
      class="size-7 rounded-lg flex items-center justify-center relative shrink-0"
      style="background: var(--accent-muted); border: 1px solid var(--accent-glow);"
    >
      <UIcon name="i-lucide-layers" class="size-3.5" style="color: var(--accent);" />
    </div>
    <div class="flex-1 flex flex-col min-w-0">
      <span class="text-[12px] font-semibold tracking-tight" style="color: var(--text-primary); font-family: var(--font-display);">
        Nuxt Boilerplate
      </span>
    </div>
  </div>
</Transition>
```

**Step 2: Add sidebar-content transition to the `<style scoped>` block**

In the `<style scoped>` section at the bottom of `app/app.vue`, add:

```css
/* Sidebar content crossfade */
.sidebar-content-enter-active {
  transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1), transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: 0.1s;
}
.sidebar-content-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.sidebar-content-enter-from {
  opacity: 0;
  transform: translateX(-8px);
}
.sidebar-content-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
```

**Step 3: Commit**

```bash
git add app/app.vue
git commit -m "feat: add sidebar content crossfade animation on collapse"
```

---

### Task 8: Active Nav Indicator Animation

**Files:**
- Modify: `app/app.vue` (add transition to the active route indicator bar)

**Step 1: Animate the nav active indicator bar**

In `app/app.vue`, the nav indicator bar is the `<div>` inside the `<NuxtLink>` with `v-if="isActive(link.to)"` (around line 162). To make it animate smoothly, change from `v-if` to always-present with animated height/opacity.

Replace the indicator div (lines 162-165):

```html
<div
  v-if="isActive(link.to)"
  class="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] h-4 rounded-r-full"
  style="background: var(--accent); box-shadow: 0 0 10px var(--accent-glow);"
/>
```

With:

```html
<div
  class="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] rounded-r-full transition-all duration-300"
  :class="isActive(link.to) ? 'h-4 opacity-100' : 'h-0 opacity-0'"
  :style="{
    background: 'var(--accent)',
    boxShadow: isActive(link.to) ? '0 0 10px var(--accent-glow)' : 'none',
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
  }"
/>
```

**Step 2: Commit**

```bash
git add app/app.vue
git commit -m "feat: animate sidebar nav active indicator bar"
```

---

### Task 9: Ambient Gradient Glow on Dashboard Stat Cards

**Files:**
- Modify: `app/assets/css/main.css` (add ambient glow keyframes)
- Modify: `app/pages/index.vue` (add ambient glow class to stat grid)

**Step 1: Add ambient glow keyframes to `main.css`**

Add after the card-appear section:

```css
/* ============================================
   Ambient Gradient Glow
   ============================================ */

@keyframes ambientGlow {
  0%, 100% {
    opacity: 0.3;
    transform: translate(-30%, -30%) scale(1);
  }
  33% {
    opacity: 0.5;
    transform: translate(-20%, -40%) scale(1.1);
  }
  66% {
    opacity: 0.35;
    transform: translate(-40%, -25%) scale(0.95);
  }
}

.ambient-glow {
  position: relative;
}

.ambient-glow::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
  animation: ambientGlow 8s ease-in-out infinite;
  z-index: 0;
  opacity: 0.3;
}
```

**Step 2: Apply to dashboard stat grid**

In `app/pages/index.vue`, find the stat cards grid container (line ~101):

```html
<div v-else class="grid grid-cols-2 md:grid-cols-4 gap-3">
```

Change to:

```html
<div v-else class="grid grid-cols-2 md:grid-cols-4 gap-3 ambient-glow overflow-hidden">
```

**Step 3: Commit**

```bash
git add app/assets/css/main.css app/pages/index.vue
git commit -m "feat: add ambient gradient glow effect to dashboard stat cards"
```

---

### Task 10: Skeleton Shimmer Upgrade and Graph Node Entrance

**Files:**
- Modify: `app/assets/css/main.css` (upgrade skeleton, add graph node entrance)

**Step 1: Upgrade skeleton shimmer with warm accent tint**

Replace the existing skeleton keyframes and class (lines ~1119-1136):

```css
@keyframes skeletonShine {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.skeleton-shine {
  background: linear-gradient(
    90deg,
    var(--skeleton-from) 25%,
    var(--skeleton-to) 50%,
    var(--skeleton-from) 75%
  );
  background-size: 200% 100%;
  animation: skeletonShine 1.8s ease-in-out infinite;
}
```

With:

```css
@keyframes skeletonShine {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.skeleton-shine {
  background: linear-gradient(
    105deg,
    var(--skeleton-from) 20%,
    var(--skeleton-to) 38%,
    var(--accent-glow) 50%,
    var(--skeleton-to) 62%,
    var(--skeleton-from) 80%
  );
  background-size: 200% 100%;
  animation: skeletonShine 2s var(--ease-in-out, ease-in-out) infinite;
  border-radius: inherit;
}
```

**Step 2: Add graph node entrance animation**

Add after the graph canvas section (after the minimap restyle, around line 401):

```css
/* Graph node entrance */
@keyframes graphNodeIn {
  from {
    opacity: 0;
    transform: scale(0.85);
    filter: blur(6px);
  }
  to {
    opacity: 1;
    transform: scale(1);
    filter: blur(0);
  }
}

.vue-flow__node {
  animation: graphNodeIn 0.45s var(--ease-spring) both;
}

.vue-flow__node:nth-child(1) { animation-delay: 0ms; }
.vue-flow__node:nth-child(2) { animation-delay: 40ms; }
.vue-flow__node:nth-child(3) { animation-delay: 80ms; }
.vue-flow__node:nth-child(4) { animation-delay: 120ms; }
.vue-flow__node:nth-child(5) { animation-delay: 160ms; }
.vue-flow__node:nth-child(6) { animation-delay: 200ms; }
.vue-flow__node:nth-child(7) { animation-delay: 240ms; }
.vue-flow__node:nth-child(n + 8) { animation-delay: 280ms; }

/* Graph edge draw-in */
@keyframes edgeDrawIn {
  from {
    stroke-dashoffset: 100;
    opacity: 0;
  }
  to {
    stroke-dashoffset: 0;
    opacity: 1;
  }
}

.vue-flow__edge path {
  stroke-dasharray: 6 4;
  animation: edgeFlow 1.5s linear infinite, edgeDrawIn 0.6s var(--ease-spring) both;
  animation-delay: 0.3s, 0.2s;
}
```

**Step 3: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: warm skeleton shimmer and staggered graph node entrance"
```

---

### Task 11: Upgrade Counter, Toggle, and Number Animations

**Files:**
- Modify: `app/assets/css/main.css` (upgrade counter animation, toggle switch, number)

**Step 1: Upgrade counter animation with spring**

Replace the existing countUp keyframes (lines ~1204-1217):

```css
@keyframes countUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.counter-animate {
  animation: countUp 0.5s ease both;
}
```

With:

```css
@keyframes countUp {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
    filter: blur(2px);
  }
  60% {
    opacity: 1;
    transform: translateY(-2px) scale(1.02);
    filter: blur(0);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

.counter-animate {
  animation: countUp 0.55s var(--ease-spring) both;
}
```

**Step 2: Upgrade toggle switch transitions**

Replace the `.field-toggle__thumb` transition (line ~786):

```css
transition: transform 0.2s cubic-bezier(0.65, 0, 0.35, 1);
```

With:

```css
transition: transform 0.25s var(--ease-bounce);
```

And in `.field-toggle__track` (line ~765), replace:

```css
transition:
  background 0.2s ease,
  border-color 0.2s ease,
  box-shadow 0.2s ease;
```

With:

```css
transition:
  background 0.25s var(--ease-spring),
  border-color 0.25s var(--ease-spring),
  box-shadow 0.3s var(--ease-spring);
```

**Step 3: Upgrade graph node hover**

Replace the `.graph-node` transition (lines ~250-254):

```css
transition:
  border-color 0.2s,
  box-shadow 0.2s,
  opacity 0.2s,
  transform 0.2s;
```

With:

```css
transition:
  border-color 0.25s var(--ease-spring),
  box-shadow 0.3s var(--ease-spring),
  opacity 0.2s var(--ease-spring),
  transform 0.3s var(--ease-spring);
```

**Step 4: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: spring counters, bouncy toggle, smoother graph nodes"
```

---

### Task 12: Update Reduced Motion and Verify

**Files:**
- Modify: `app/assets/css/main.css` (update reduced-motion section)

**Step 1: Ensure reduced-motion disables all new animations**

Replace the existing `@media (prefers-reduced-motion: reduce)` section (lines ~907-921):

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}
```

With:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .page-enter-active,
  .page-leave-active,
  .layout-enter-active,
  .layout-leave-active {
    transition: none;
  }

  .page-enter-from,
  .page-leave-to,
  .layout-enter-from,
  .layout-leave-to {
    filter: none !important;
  }

  .ambient-glow::before {
    display: none;
  }

  .stagger-item,
  .stagger-section > *,
  .vue-flow__node,
  .bell-ring,
  .badge-bounce-in,
  .card-appear,
  .counter-animate {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
  }
}
```

**Step 2: Verify by running dev server**

Run: `bun run dev`
Expected: Server starts on http://localhost:3000. Navigate through all pages — page transitions should use scale+blur, stagger items reveal with cinematic effect, hovering cards shows spring physics, graph nodes scale in on load.

**Step 3: Commit**

```bash
git add app/assets/css/main.css
git commit -m "feat: comprehensive reduced-motion overrides for all new animations"
```

---

### Task 13: Final Mobile Backdrop and Misc Transitions

**Files:**
- Modify: `app/app.vue` (animate mobile backdrop)

**Step 1: Animate mobile backdrop fade**

In `app/app.vue`, find the mobile backdrop div (line ~262):

```html
<div
  v-if="sidebarMobileOpen"
  class="fixed inset-0 z-40 bg-black/50 md:hidden"
  @click="sidebarMobileOpen = false"
/>
```

Replace with a `<Transition>` wrapper:

```html
<Transition name="backdrop">
  <div
    v-if="sidebarMobileOpen"
    class="fixed inset-0 z-40 bg-black/50 md:hidden"
    @click="sidebarMobileOpen = false"
  />
</Transition>
```

**Step 2: Add backdrop transition to `<style scoped>`**

Add to the existing `<style scoped>` block:

```css
/* Mobile backdrop fade */
.backdrop-enter-active {
  transition: opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.backdrop-leave-active {
  transition: opacity 0.2s ease;
}
.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}
```

**Step 3: Commit**

```bash
git add app/app.vue
git commit -m "feat: animate mobile backdrop fade in/out"
```
