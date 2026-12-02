<script setup lang="ts">
import { computed, ref } from 'vue';
import { toLines } from './tokens';

const mods = [
  { key: 'ai', label: 'AI', file: 'terminal', p1: 'M4 5h16v11H9l-5 4z', p2: 'M9 10.5h6', src: "leaf context\n\n// prints the app map for your assistant:\n// app type, modules, routes, models" },
  { key: 'queue', label: 'Queues', file: 'app/controllers/UsersController.php', p1: 'M4 6h16M4 12h16', p2: 'M4 18h10', src: "dispatch(SendEmailJob::with($userId));\n\n// run the worker with: leaf queue:work" },
  { key: 'files', label: 'Files', file: 'app/controllers/ProfileController.php', p1: 'M5 4h9l5 5v11H5z', p2: 'M12 17v-6M9.5 13.5L12 11l2.5 2.5', src: "$uploaded = request()->upload('photo', 'uploads/avatars');" },
  { key: 'lang', label: 'Languages', file: 'app/routes/_locale.php', p1: 'M12 3a9 9 0 100 18 9 9 0 000-18z', p2: 'M3 12h18M12 3c3 3 3 15 0 18', src: "app()->get('/language/{locale}', function ($locale) {\n    return lingo()->setCurrentLocale($locale);\n});" },
];
const locales = [
  ['EN', 'Welcome back'],
  ['FR', 'Bon retour'],
  ['DE', 'Willkommen zurück'],
];
const mod = ref(0);
const lang = ref(0);
const cur = computed(() => mods[mod.value]);
const lines = computed(() => toLines(cur.value.src));
</script>

<template>
  <section>
    <div class="h4-pad h4-sec" style="display: flex; flex-direction: column; gap: 36px">
      <div class="h4-fhead">
        <span class="h4-ficon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><path d="M16.5 14v5M14 16.5h5" stroke="#E8753A" /></svg>
        </span>
        <span class="h4-flabel">Modules</span>
        <h2 class="h4-h2">Start small. Add the rest when you need it.</h2>
        <p class="h4-muted" style="font-size: 15px">25+ first-party modules plug in the day your product asks for them.</p>
        <a class="h4-more" href="/docs/modules">All 25+ modules <span aria-hidden="true">→</span></a>
      </div>
      <div style="display: flex; gap: 4px; flex-wrap: wrap" role="tablist">
        <button v-for="(m, i) in mods" :key="m.key" type="button" role="tab" :aria-selected="i === mod" class="h4-pick" :class="{ 'h4-pick-on': i === mod }" @click="mod = i">
          <span class="h4-pi">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path :d="m.p1" /><path :d="m.p2" :stroke="i === mod ? '#E8753A' : 'currentColor'" /></svg>
          </span>
          {{ m.label }}
        </button>
      </div>
      <div class="h4-mod-row">
        <div class="h4-stage">
          <div aria-hidden="true" class="h4-blob h4-stage-glow" />
          <div class="h4-card h4-mod-card">
            <div v-if="cur.key === 'ai'" style="display: flex; flex-direction: column; gap: 4px">
              <p style="font-size: 15px; font-weight: 600; margin-bottom: 6px">What the agent touches</p>
              <div class="h4-mono h4-touch"><span class="h4-muted">reads&nbsp;&nbsp;</span> .leaf/CONTEXT.md</div>
              <div class="h4-mono h4-touch"><span class="h4-muted">reads&nbsp;&nbsp;</span> app/routes/*.php</div>
              <div class="h4-mono h4-touch"><span class="h4-good">writes&nbsp;</span> app/routes/_webhooks.php</div>
              <div class="h4-mono h4-touch"><span class="h4-good">writes&nbsp;</span> app/controllers/WebhooksController.php</div>
              <div class="h4-mono h4-touch"><span style="color: #E8753A">syncs&nbsp;&nbsp;</span> .leaf/CONTEXT.md</div>
            </div>
            <div v-else-if="cur.key === 'queue'" style="display: flex; flex-direction: column">
              <p style="font-size: 15px; font-weight: 600; margin-bottom: 6px">Jobs</p>
              <div class="h4-qrow"><span class="h4-mono" style="font-size: 12px">SendEmailJob · user 42</span><span class="h4-jb">done</span></div>
              <div class="h4-qrow"><span class="h4-mono" style="font-size: 12px">SendEmailJob · user 43</span><span class="h4-jb" style="animation-delay: -2s">done</span></div>
              <div class="h4-qrow"><span class="h4-mono" style="font-size: 12px">SendEmailJob · user 44</span><span class="h4-jb" style="animation-delay: -4s">done</span></div>
              <span class="h4-muted" style="font-size: 12px; margin-top: 10px">The page answered right away. The worker sends the emails.</span>
            </div>
            <div v-else-if="cur.key === 'files'" style="display: flex; flex-direction: column; gap: 12px">
              <p style="font-size: 15px; font-weight: 600">Profile photo</p>
              <div class="h4-upload">
                <span class="h4-upload-thumb" />
                <div style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
                  <span style="font-size: 13px">emma.jpg</span><span class="h4-mono h4-muted" style="font-size: 11px">uploads/avatars/emma.jpg</span>
                </div>
              </div>
              <span class="h4-good" style="font-size: 12px">Uploaded</span>
            </div>
            <div v-else style="display: flex; flex-direction: column; gap: 12px">
              <div class="h4-segs" style="align-self: flex-start">
                <button v-for="(l, i) in locales" :key="l[0]" type="button" class="h4-seg" :class="{ 'h4-seg-on': i === lang }" @click="lang = i">{{ l[0] }}</button>
              </div>
              <p style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em">{{ locales[lang][1] }}</p>
              <span class="h4-muted" style="font-size: 12px">Same page, switched with one route.</span>
            </div>
          </div>
        </div>
        <div class="h4-code h4-code-dark">
          <div class="h4-mono" style="font-size: 11px; color: #8f867b; padding: 0 0 12px 44px">{{ cur.file }}</div>
          <div v-for="ln in lines" :key="cur.key + ln.n" class="h4-ln">
            <span class="h4-lnn">{{ ln.n }}</span>
            <span><span v-for="(sg, j) in ln.segs" :key="j" :class="sg.c">{{ sg.t }}</span></span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
