<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

// hero story: the agent asks, Leaf plugs in the module, the app gains the feature
const chips = [
  { name: 'auth', x: 52, y: 140, wire: 'M52 140 L120 168' },
  { name: 'db', x: 368, y: 140, wire: 'M368 140 L300 168' },
  { name: 'billing', x: 48, y: 286, wire: 'M48 282 L120 254' },
  { name: 'mail', x: 372, y: 286, wire: 'M372 282 L300 254' },
];
const steps = [
  { ask: 'Add sign-in', mod: 'auth', gain: 'Sign-in' },
  { ask: 'Save the orders', mod: 'db', gain: 'Orders' },
  { ask: 'Take payments', mod: 'billing', gain: 'Checkout' },
  { ask: 'Email receipts', mod: 'mail', gain: 'Receipts' },
];
const at = ref(0);
const run = ref(0);
const phase = ref(3);
const typed = ref(steps[0].ask);
const step = computed(() => steps[at.value]);
let timers: ReturnType<typeof setTimeout>[] = [];
const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

const play = () => {
  timers = [];
  if (document.hidden) {
    later(play, 1000);
    return;
  }
  // fade the last step out before its labels change
  phase.value = 0;
  typed.value = '';
  const next = (at.value + 1) % steps.length;
  later(() => {
    at.value = next;
    run.value++;
  }, 400);
  const ask = steps[next].ask;
  for (let i = 1; i <= ask.length; i++) later(() => (typed.value = ask.slice(0, i)), 400 + i * 50);
  const done = 400 + ask.length * 50;
  later(() => (phase.value = 1), done + 250);
  later(() => (phase.value = 2), done + 850);
  later(() => (phase.value = 3), done + 1350);
  later(play, done + 3200);
};

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  later(play, 2400);
});
onBeforeUnmount(() => timers.forEach(clearTimeout));

const methods = [
  { label: 'Leaf CLI', cmd: 'leaf create my-app' },
  { label: 'Composer', cmd: 'composer create-project leafs/mvc my-app' },
  // a prompt for a coding agent: it installs PHP, Composer and Leaf, then creates the app
  {
    label: 'Coding agent',
    prompt: true,
    cmd: 'Set up Leaf on this machine and create a new app called my-app. Fetch https://leafphp.dev/ai/setup.md raw with curl and follow it step by step.',
  },
];
const install = ref(0);
const copied = ref(false);
const cmd = computed(() => methods[install.value].cmd);
const isPrompt = computed(() => !!methods[install.value].prompt);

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
          Leaf gives you and your coding agent everything a real app needs: sign-in, payments, email and a database,
          ready when you need them. When it's built, it runs on hosting that costs a few dollars a month.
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
            <button type="button" class="h4-copy" :class="{ 'h4-copied': copied }" @click="copy">{{ copied ? 'Copied' : isPrompt ? 'Copy prompt' : 'Copy' }}</button>
          </div>
          <div v-if="isPrompt" class="h4-install-prompt">
            <p>{{ cmd }}</p>
            <span class="h4-faint">Paste this into Claude Code, Cursor or Codex. No PHP needed first.</span>
          </div>
          <div v-else class="h4-mono h4-install-cmd"><span class="h4-faint">$</span> {{ cmd }}</div>
        </div>
      </div>
      <div class="h4-hero-art">
        <svg class="h4-floaty h4-stack" viewBox="0 0 420 420" width="420" height="420" role="img"
          aria-label="Your coding agent asks for a feature, Leaf plugs in the module for it, and your app gains it: sign-in, orders, payments and email">
          <defs>
            <linearGradient id="h4base" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#F5B731" />
              <stop offset=".5" stop-color="#E8753A" />
              <stop offset="1" stop-color="#C24F24" />
            </linearGradient>
          </defs>
          <!-- leaf core -->
          <path class="h4-st-core" d="M210 236 L330 296 L330 308 L210 368 L90 308 L90 296 Z" fill="url(#h4base)" />
          <path d="M210 236 L330 296 L210 356 L90 296 Z" fill="#2B1A10" stroke="#E8753A" stroke-width="1.2" stroke-linejoin="round" />
          <text x="210" y="300" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11" fill="#F5B731">leaf core</text>
          <!-- modules -->
          <path class="h4-svg-face h4-svg-line h4-st-layer" :class="{ 'h4-st-hot': phase >= 2 }" d="M210 150 L330 210 L210 270 L90 210 Z" stroke-width="1.2" stroke-linejoin="round" />
          <text class="h4-svg-faint" x="210" y="226" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11">modules</text>
          <text class="h4-st-name" :class="{ 'h4-st-in': phase >= 2 }" x="210" y="244" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11">+ {{ step.mod }}</text>
          <!-- your app -->
          <path class="h4-svg-face h4-svg-line h4-st-layer" :class="{ 'h4-st-hot': phase >= 3 }" d="M210 70 L330 130 L210 190 L90 130 Z" stroke-width="1.2" stroke-linejoin="round" />
          <text class="h4-svg-faint" x="210" y="126" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="11">your app</text>
          <text class="h4-st-name" :class="{ 'h4-st-in': phase >= 3 }" x="210" y="146" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500">{{ step.gain }}</text>
          <!-- module chips and their connectors -->
          <g v-for="(c, i) in chips" :key="c.name" class="h4-st-chip" :class="{ 'h4-st-on': i === at && phase >= 1 }">
            <path class="h4-svg-line" :d="c.wire" stroke-width="1" fill="none" />
            <path :key="'w' + run" class="h4-st-wire" :d="c.wire" pathLength="1" stroke-width="1.6" fill="none" />
            <rect :x="c.x - 38" :y="c.y - 18" width="76" height="28" rx="8" />
            <text :x="c.x" :y="c.y" text-anchor="middle" font-family="Inter, sans-serif" font-size="11">{{ c.name }}</text>
          </g>
          <!-- the agent's request -->
          <path class="h4-st-flow" d="M210 44 L210 70" stroke="#E8753A" stroke-width="1.2" stroke-dasharray="3 3" />
          <g class="h4-st-ask">
            <rect x="110" y="8" width="200" height="34" rx="17" />
            <circle cx="132" cy="25" r="4" fill="#E8753A" />
            <text x="144" y="29" font-family="ui-monospace, Menlo, monospace" font-size="12">{{ typed }}<tspan class="h4-st-caret">|</tspan></text>
          </g>
        </svg>
      </div>
    </div>
  </section>
</template>
