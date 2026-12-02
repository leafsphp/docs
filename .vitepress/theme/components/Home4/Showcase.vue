<script setup lang="ts">
// Products people run on Leaf (Creative Leaf client work and Leaf Lab tools),
// mixed with templates you can start from. Order is tuned for the 5-column wall.
const CL = 'https://thecreativeleaf.com/assets/img/web/';

interface Tile {
  name: string;
  img: string;
  url?: string;
  template?: boolean;
}

const tiles: Tile[] = [
  { name: 'Seev Plus', img: CL + 'seev-plus-sm.webp' },
  { name: 'Pulse analytics', img: '/showcase/tpl-pulse.jpg', template: true },
  { name: 'Afro Asia Media', img: CL + 'afro-asia-media-sm.webp', url: 'https://apps.apple.com/gh/app/afro-asia-media/id6756530786' },
  { name: 'Kata', img: '/showcase/kata.jpg', url: 'https://kata.leafphp.dev' },
  { name: 'Field Notes blog', img: '/showcase/tpl-fieldnotes.jpg', template: true },
  { name: '1936 Brand Consult', img: CL + '1936-brand-consult-sm.webp', url: 'https://1936brandconsult.com/' },
  { name: 'Skedaddle', img: CL + 'skedaddle-sm.webp' },
  { name: 'Ledger invoicing', img: '/showcase/tpl-ledger.jpg', template: true },
  { name: 'Friday', img: '/showcase/friday.jpg' },
  { name: 'AfroMachine Music', img: CL + 'afromachine-sm.webp', url: 'https://www.afromachinemusic.com/' },
  { name: 'Adinkra Supply store admin', img: '/showcase/tpl-adinkra.jpg', template: true },
  { name: 'Wubalo', img: CL + 'wubalo-sm.webp' },
  { name: 'Craftly', img: '/showcase/craftly.jpg' },
  { name: 'Studio Nala bookings', img: '/showcase/tpl-nala.jpg', template: true },
  { name: 'Selll', img: CL + 'selll-sm.webp' },
  { name: 'Alchemy', img: '/showcase/alchemy.jpg', url: 'https://alchemy.leafphp.dev' },
  { name: 'Orbit docs', img: '/showcase/tpl-orbit.jpg', template: true },
  { name: 'Bitkern', img: CL + 'bitkern-sm.webp' },
];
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
          <component :is="t.url ? 'a' : 'div'" v-for="t in tiles" :key="t.name" class="h4-shot"
            :href="t.url" :target="t.url ? '_blank' : undefined" :rel="t.url ? 'noopener' : undefined"
            :aria-label="t.template ? t.name + ' template' : t.name">
            <img :src="t.img" :alt="t.template ? t.name + ' template' : t.name" loading="lazy" />
            <span v-if="t.template" class="h4-shot-badge">Template</span>
            <span class="h4-shot-cap">{{ t.name }}</span>
          </component>
        </div>
      </div>
    </div>
  </section>
</template>
