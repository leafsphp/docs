<script setup lang="ts">
import { useElementSize } from '@vueuse/core';
import { onMounted, onUnmounted, ref, watchEffect } from 'vue';

defineProps<{
  version: string;
}>();

const el = ref<HTMLElement>();
// border-box: the layout offset must match the banner's full rendered height,
// padding included, or a see-through gap shows above the nav
const { height } = useElementSize(el, undefined, { box: 'border-box' });

// The strip scrolls away with the page. The nav, sidebar and aside follow it
// up through --lf-top (banner height minus scroll, never below 0), so they end
// flush with the top once the strip is gone. Content offset never changes.
let frame = 0;
const sync = () => {
  frame = 0;
  const h = height.value || 0;
  document.documentElement.style.setProperty('--lf-top', `${Math.max(0, h - window.scrollY)}px`);
};
const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(sync);
};

watchEffect(() => {
  if (height.value) {
    document.documentElement.style.setProperty('--vp-layout-top-height', `${height.value}px`);
    sync();
  }
});

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  sync();
});
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll);
  if (frame) cancelAnimationFrame(frame);
});

const dismiss = () => {
  localStorage.setItem(
    'leaf-version-banner',
    (Date.now() + 8.64e7 * 1).toString() // current time + 1 day
  );

  document.documentElement.classList.add('banner-dismissed');
};
</script>

<template>
  <div ref="el" class="banner">
    <a href="https://blog.leafphp.dev/posts/fastest-way-to-build" class="banner-link">
      <span class="banner-full">Leaf just got 5x faster. See everything we built while we were quiet</span>
      <span class="banner-short">Leaf just got 5x faster</span>
      <span aria-hidden="true">→</span>
    </a>

    <button type="button" class="banner-close" aria-label="Dismiss announcement" @click="dismiss">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path
          d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
      </svg>
    </button>
  </div>
</template>

<style>
html {
  --vp-layout-top-height: 36px;
}

.banner-dismissed {
  --vp-layout-top-height: 0px !important;
  --lf-top: 0px !important;
}

/* fixed chrome follows the strip up as it scrolls away */
@media (min-width: 960px) {
  .VPNav {
    top: var(--lf-top, var(--vp-layout-top-height, 0px)) !important;
  }
}
.VPSidebar {
  top: var(--lf-top, var(--vp-layout-top-height, 0px)) !important;
}
/* on desktop the sidebar sits below the nav, not under it */
@media (min-width: 960px) {
  .VPSidebar {
    top: calc(var(--lf-top, var(--vp-layout-top-height, 0px)) + var(--vp-nav-height)) !important;
  }
  .VPContent.has-sidebar::before {
    top: calc(var(--lf-top, var(--vp-layout-top-height, 0px)) + var(--vp-nav-height)) !important;
  }
}
.VPLocalNav {
  padding-top: var(--lf-top, var(--vp-layout-top-height, 0px)) !important;
}
.VPNavScreen {
  top: calc(var(--vp-nav-height) + var(--lf-top, var(--vp-layout-top-height, 0px))) !important;
}
.VPDoc .aside-container {
  padding-top: calc(var(--vp-nav-height) + var(--lf-top, var(--vp-layout-top-height, 0px)) + var(--vp-doc-top-height, 0px) + 48px) !important;
}
</style>

<style scoped>
.banner-dismissed .banner {
  display: none;
}

.banner {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: var(--vp-z-index-layout-top);
  height: 36px;
  overflow: hidden;
  background: linear-gradient(120deg, #f7c451 0%, #ee8a45 38%, #e06a34 66%, #c24f24 100%);
}

.banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(115deg, rgba(255, 255, 255, 0.13) 0 2px, transparent 2px 16px);
  pointer-events: none;
}

.banner::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 40%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.35), transparent);
  animation: banner-sheen 5s 1s ease-in-out infinite;
  pointer-events: none;
}

@keyframes banner-sheen {
  from {
    transform: translateX(-120%);
  }
  to {
    transform: translateX(260%);
  }
}

.banner-link {
  position: relative;
  z-index: 1;
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 48px;
  color: #2a1408 !important;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none !important;
  white-space: nowrap;
}

.banner-link:hover .banner-full,
.banner-link:hover .banner-short {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.banner-short {
  display: none;
}

.banner-close {
  position: absolute;
  top: 50%;
  right: 10px;
  z-index: 2;
  display: inline-flex;
  width: 26px;
  height: 26px;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: #2a1408;
  transform: translateY(-50%);
  transition: background-color 0.2s ease;
}

.banner-close:hover {
  background: rgba(42, 20, 8, 0.12);
}

.banner-close svg {
  width: 18px;
  height: 18px;
}

@media (max-width: 640px) {
  .banner-full {
    display: none;
  }
  .banner-short {
    display: inline;
  }
  .banner-link {
    padding: 0 40px 0 12px;
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .banner::after {
    animation: none;
  }
}
</style>
