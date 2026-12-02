<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

// Products people run on Leaf (Creative Leaf client work and Leaf Lab tools),
// mixed with templates you can start from. Order is tuned for the 5-column wall.
const CL = 'https://thecreativeleaf.com/assets/img/web/';

interface Tile {
  name: string;
  img: string;
  url?: string;
  template?: boolean;
  /** height / width of the image, used to balance the columns */
  r: number;
}

const tiles: Tile[] = [
  { name: 'Seev Plus', img: CL + 'seev-plus-sm.webp', r: 0.625 },
  { name: 'Pulse analytics', img: '/showcase/tpl-pulse.jpg', template: true, r: 0.625 },
  { name: 'Afro Asia Media', img: CL + 'afro-asia-media-sm.webp', url: 'https://apps.apple.com/gh/app/afro-asia-media/id6756530786', r: 0.460 },
  { name: 'Kata', img: '/showcase/kata.jpg', url: 'https://kata.leafphp.dev', r: 0.562 },
  { name: 'Field Notes blog', img: '/showcase/tpl-fieldnotes.jpg', template: true, r: 0.625 },
  { name: '1936 Brand Consult', img: CL + '1936-brand-consult-sm.webp', url: 'https://1936brandconsult.com/', r: 0.625 },
  { name: 'Skedaddle', img: CL + 'skedaddle-sm.webp', r: 0.460 },
  { name: 'Ledger invoicing', img: '/showcase/tpl-ledger.jpg', template: true, r: 0.625 },
  { name: 'Friday', img: '/showcase/friday.jpg', r: 0.562 },
  { name: 'AfroMachine Music', img: CL + 'afromachine-sm.webp', url: 'https://www.afromachinemusic.com/', r: 0.625 },
  { name: 'Adinkra Supply store admin', img: '/showcase/tpl-adinkra.jpg', template: true, r: 0.625 },
  { name: 'Wubalo', img: CL + 'wubalo-sm.webp', r: 0.625 },
  { name: 'Craftly', img: '/showcase/craftly.jpg', r: 0.562 },
  { name: 'Studio Nala bookings', img: '/showcase/tpl-nala.jpg', template: true, r: 0.625 },
  { name: 'Selll', img: CL + 'selll-sm.webp', r: 0.515 },
  { name: 'Alchemy', img: '/showcase/alchemy.jpg', url: 'https://alchemy.leafphp.dev', r: 0.562 },
  { name: 'Orbit docs', img: '/showcase/tpl-orbit.jpg', template: true, r: 0.625 },
  { name: 'Bitcart', img: '/showcase/bitcart.jpg', r: 0.625 },
];

// Flex columns instead of CSS multi-column: Chrome drops tiles from a
// multi-column box when one of them is transformed on hover. Tiles go to the
// shortest column so the wall stays even; the count follows the viewport.
const count = ref(4);
const cols = computed(() => {
  const out: Tile[][] = Array.from({ length: count.value }, () => []);
  const heights = new Array(count.value).fill(0);
  for (const t of tiles) {
    const i = heights.indexOf(Math.min(...heights));
    out[i].push(t);
    heights[i] += t.r + 0.04;
  }
  return out;
});

let mqs: MediaQueryList[] = [];
const sync = () => {
  count.value = window.matchMedia('(max-width: 640px)').matches ? 2 : window.matchMedia('(max-width: 960px)').matches ? 3 : 4;
};
onMounted(() => {
  mqs = ['(max-width: 640px)', '(max-width: 960px)'].map((q) => window.matchMedia(q));
  mqs.forEach((m) => m.addEventListener('change', sync));
  sync();
});
onUnmounted(() => mqs.forEach((m) => m.removeEventListener('change', sync)));
</script>

<template>
  <section id="built">
    <div class="h4-pad" style="padding-top: 96px; padding-bottom: 48px">
      <h2 class="h4-h2" style="max-width: 760px">Build whatever you want, by hand or with your agent.</h2>
      <p class="h4-muted" style="font-size: 15px; line-height: 1.6; max-width: 620px; margin-top: 14px">
        Leaf stays small, so it never pushes you toward the same app twice. Here are some of the products people run on
        it, plus templates you can start from today.
      </p>
    </div>
    <div class="h4-wallframe">
      <div class="h4-wall">
        <div class="h4-wallcols">
          <div v-for="(col, ci) in cols" :key="ci" class="h4-wallcol">
            <component :is="t.url ? 'a' : 'div'" v-for="t in col" :key="t.name" class="h4-shot"
              :href="t.url" :target="t.url ? '_blank' : undefined" :rel="t.url ? 'noopener' : undefined"
              :aria-label="t.template ? t.name + ' template' : t.name">
              <img :src="t.img" :alt="t.template ? t.name + ' template' : t.name" loading="eager" decoding="async" :style="{ aspectRatio: 1 / t.r }" />
              <span v-if="t.template" class="h4-shot-badge">Template</span>
              <span class="h4-shot-cap">{{ t.name }}</span>
            </component>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
