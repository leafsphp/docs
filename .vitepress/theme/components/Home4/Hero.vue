<script setup lang="ts">
import { computed, ref } from 'vue';

const methods = [
  { label: 'Leaf CLI', cmd: 'leaf create my-app' },
  { label: 'Composer', cmd: 'composer create-project leafs/mvc my-app' },
];
const install = ref(0);
const copied = ref(false);
const cmd = computed(() => methods[install.value].cmd);

const pick = (i: number) => {
  install.value = i;
  copied.value = false;
};
const copy = () => {
  try {
    navigator.clipboard.writeText(cmd.value);
  } catch (e) {}
  copied.value = true;
  setTimeout(() => (copied.value = false), 1400);
};
</script>

<template>
  <section id="top" class="h4-hero">
    <div aria-hidden="true">
      <div class="h4-blob h4-hero-glow" />
    </div>
    <div class="h4-hero-row">
      <div class="h4-hero-copy">
        <span class="h4-mono h4-muted h4-eyebrow">FREE AND OPEN SOURCE</span>
        <h1 class="h4-h1">The easiest way to build a real web app, <span class="h4-grad">by hand or with AI</span></h1>
        <p class="h4-muted h4-hero-lede">
          Leaf is a lightweight web framework. Start a project in one command, add sign-in, payments and more as you
          need them, and run it anywhere PHP runs, down to a few-dollar shared plan. The code stays clean whether you
          write it or your coding agent does.
        </p>
        <div class="h4-hero-btns">
          <a class="h4-btn h4-btn-ink" href="/docs/">Start building <span aria-hidden="true">→</span></a>
          <a class="h4-btn h4-btn-line" href="https://github.com/leafsphp/leaf" target="_blank" rel="noopener">View on GitHub</a>
        </div>
        <div class="h4-install">
          <div class="h4-install-tabs">
            <button v-for="(m, i) in methods" :key="m.label" type="button" class="h4-tab" :class="{ 'h4-tab-on': i === install }" @click="pick(i)">
              {{ m.label }}
            </button>
            <div style="flex: 1" />
            <button type="button" class="h4-copy" :class="{ 'h4-copied': copied }" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
          </div>
          <div class="h4-mono h4-install-cmd"><span class="h4-faint">$</span> {{ cmd }}</div>
        </div>
      </div>
      <div class="h4-hero-art">
        <svg class="h4-floaty" viewBox="0 0 420 420" width="420" height="420" role="img"
          aria-label="A Leaf app drawn as stacked layers: your app on top, modules in the middle, Leaf core at the base">
          <defs>
            <linearGradient id="h4base" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#F5B731" />
              <stop offset=".5" stop-color="#E8753A" />
              <stop offset="1" stop-color="#C24F24" />
            </linearGradient>
          </defs>
          <path d="M210 236 L330 296 L330 308 L210 368 L90 308 L90 296 Z" fill="url(#h4base)" />
          <path d="M210 236 L330 296 L210 356 L90 296 Z" fill="#2B1A10" stroke="#E8753A" stroke-width="1.2" stroke-linejoin="round" />
          <text x="210" y="300" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#F5B731">leaf core</text>
          <path class="h4-svg-face h4-svg-line" d="M210 150 L330 210 L210 270 L90 210 Z" stroke-width="1.2" stroke-linejoin="round" />
          <text class="h4-svg-faint" x="210" y="214" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11">modules</text>
          <path class="h4-svg-face h4-svg-line" d="M210 70 L330 130 L210 190 L90 130 Z" stroke-width="1.2" stroke-linejoin="round" />
          <text class="h4-svg-faint" x="210" y="134" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11">your app</text>
          <path class="h4-svg-line" d="M120 168 L52 140" stroke-width="1" />
          <path class="h4-svg-line" d="M300 168 L368 140" stroke-width="1" />
          <path class="h4-svg-line" d="M120 254 L48 282" stroke-width="1" />
          <path class="h4-svg-line" d="M300 254 L372 282" stroke-width="1" />
          <g class="h4-svg-chip">
            <rect x="14" y="122" width="76" height="28" rx="8" />
            <rect x="330" y="122" width="76" height="28" rx="8" />
            <rect x="10" y="268" width="76" height="28" rx="8" />
            <rect x="334" y="268" width="76" height="28" rx="8" />
          </g>
          <g class="h4-svg-text" font-family="Inter, sans-serif" font-size="11" text-anchor="middle">
            <text x="52" y="140">auth</text>
            <text x="368" y="140">db</text>
            <text x="48" y="286">billing</text>
            <text x="372" y="286">queue</text>
          </g>
          <circle cx="210" cy="40" r="4" fill="#E8753A" />
          <path d="M210 44 L210 70" stroke="#E8753A" stroke-width="1.2" stroke-dasharray="3 3" />
        </svg>
      </div>
    </div>
  </section>
</template>
