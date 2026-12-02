<script setup lang="ts">
import { computed, ref } from 'vue';

// Measured 2 Dec 2026: the same agent-built store API on Leaf 5 and Laravel 13,
// same Apache + PHP-FPM box (4 workers, 128 MB limit). Speed is a ratio because
// the box was a laptop, not a real host. Source: benchmarks/FINDINGS-cost.md
const metrics = [
  { key: 'mem', label: 'Memory', unit: 'PHP memory per request', leaf: 0.55, other: 0.87, fmt: (v: number) => `${v} MB`, lower: true },
  { key: 'speed', label: 'Speed', unit: 'Requests per second, same server', leaf: 1.7, other: 1, fmt: (v: number) => `${v}x`, lower: false },
  { key: 'files', label: 'Upload', unit: 'Files to upload', leaf: 3488, other: 6783, fmt: (v: number) => v.toLocaleString('en-US'), lower: true },
];
const pick = ref(0);
const m = computed(() => metrics[pick.value]);
const max = computed(() => Math.max(m.value.leaf, m.value.other));
</script>

<template>
  <section id="costs">
    <div class="h4-pad h4-sec" style="display: flex; flex-direction: column; gap: 36px">
      <div class="h4-fhead">
        <span class="h4-ficon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M4 19h16" /><path d="M7 15v-4M12 15V8" /><path d="M17 15V5" stroke="#E8753A" /></svg>
        </span>
        <span class="h4-flabel">What it costs</span>
        <h2 class="h4-h2">Small to build. Cheap to run.</h2>
        <p class="h4-muted" style="font-size: 15px">
          A big framework costs you twice: in the agent credits it takes to work inside it, and in the server it needs to run. Leaf keeps both small.
        </p>
      </div>

      <div class="h4-feats">
        <div class="h4-feat">
          <h3>Your agent builds with Leaf, not around it</h3>
          <p>
            Every project ships the rules and context your coding agent needs, so it reaches for Leaf's sign-in, database and mail modules instead of rewriting them, and spends your credits on your product.
          </p>
          <div class="h4-mini h4-cost-file">
            <span class="h4-mono h4-faint" style="font-size: 11px">AGENTS.md</span>
            <span class="h4-mono" style="font-size: 12px">Build with Leaf's modules first</span>
            <span class="h4-mono h4-cost-cmd"><span class="h4-faint">$</span> leaf install auth</span>
            <span class="h4-mono h4-cost-cmd"><span class="h4-faint">$</span> leaf g:model Product</span>
            <span class="h4-mono h4-cost-cmd"><span class="h4-faint">$</span> leaf db:migrate</span>
          </div>
        </div>

        <div class="h4-feat">
          <h3>Runs on a few-dollar shared plan</h3>
          <p>
            Upload your app to any host that runs PHP 8.2. No SSH, no Composer on the server, and SQLite by default, so there is no database server to set up or pay for.
          </p>
          <div class="h4-mini">
            <div class="h4-cost-row"><span class="h4-mono">public_html/</span><span class="h4-good">uploaded</span></div>
            <div class="h4-cost-row"><span class="h4-mono">/.env</span><span class="h4-good">blocked</span></div>
            <div class="h4-cost-row"><span class="h4-mono">database</span><span class="h4-muted">SQLite, no server</span></div>
            <a class="h4-cost-link" href="/learn/deployment/shared-hosting/">Shared hosting guide <span aria-hidden="true">→</span></a>
          </div>
        </div>

        <div class="h4-feat">
          <h3>Light on the server</h3>
          <p>
            The same app, built by an agent on Leaf and on Laravel, on the same server. Leaf used less memory, answered more requests and uploaded half the files.
          </p>
          <div class="h4-mini">
            <div class="h4-segs" role="tablist" aria-label="Compare" style="align-self: flex-start">
              <button v-for="(x, i) in metrics" :key="x.key" type="button" role="tab" :aria-selected="i === pick" class="h4-seg" :class="{ 'h4-seg-on': i === pick }" @click="pick = i">{{ x.label }}</button>
            </div>
            <span class="h4-faint" style="font-size: 11px">{{ m.unit }}</span>
            <div class="h4-cost-bar">
              <span class="h4-cost-name">Leaf</span>
              <span class="h4-cost-track"><span class="h4-cost-fill h4-cost-fill-on" :style="{ width: (m.leaf / max) * 100 + '%' }" /></span>
              <span class="h4-mono h4-cost-val">{{ m.fmt(m.leaf) }}</span>
            </div>
            <div class="h4-cost-bar">
              <span class="h4-cost-name h4-muted">Laravel</span>
              <span class="h4-cost-track"><span class="h4-cost-fill" :style="{ width: (m.other / max) * 100 + '%' }" /></span>
              <span class="h4-mono h4-cost-val h4-muted">{{ m.fmt(m.other) }}</span>
            </div>
          </div>
        </div>
      </div>
      <p class="h4-faint" style="font-size: 12px; margin-top: -16px">
        Measured December 2026: Leaf 5 and Laravel 13 running the same agent-built store API on Apache with PHP-FPM, 4 workers and a 128 MB limit.
        {{ m.lower ? 'Lower is better.' : 'Higher is better.' }}
      </p>
    </div>
  </section>
</template>
