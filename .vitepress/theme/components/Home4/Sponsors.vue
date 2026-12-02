<script setup lang="ts">
// Same list the rest of the site uses (src/public/sponsors.json), read at build time.
import { data } from '../../lib/sponsors.data';

const sponsors: { name: string; url: string; img: string }[] = data.sponsor || [];

// sponsors plus the "Your logo here" tile: one row on wide screens,
// two even rows on tablets and small laptops, two columns on phones
const tiles = sponsors.length + 1;
const gridVars = { '--sp-one': tiles, '--sp-two': Math.ceil(tiles / 2) };
</script>

<template>
  <section aria-labelledby="h4-sponsors-h">
    <div class="h4-pad h4-sp-head">
      <h2 id="h4-sponsors-h" class="h4-sp-title">Sponsored by</h2>
      <span class="h4-muted" style="font-size: 13px">Leaf is free and open source. These teams help keep it that way.</span>
    </div>
    <div class="h4-sp-grid" :style="gridVars">
      <a v-for="s in sponsors" :key="s.name" :href="s.url" target="_blank" rel="noopener" class="h4-sp">
        <img :src="s.img" alt="" width="30" height="30" loading="lazy" />{{ s.name }}
      </a>
      <a href="/support/" class="h4-sp h4-sp-cta" :class="{ 'h4-sp-cta-half': sponsors.length % 2 === 1 }">Your logo here <span aria-hidden="true">→</span></a>
    </div>
  </section>
</template>
