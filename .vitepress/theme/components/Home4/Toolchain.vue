<script setup lang="ts">
import { products } from '../shared/ecosystem';

const url = (n: string) => products.find((p) => p.name === n)?.url || '/docs/modules';
// tools without a logo of their own carry the Leaf mark
const logo = (n: string) => products.find((p) => p.name === n)?.logo || '/logo-circle.png';

const tools = [
  { name: 'Auth', d: 'Login, roles, permissions and subscriptions', img: logo('Auth'), url: url('Auth') },
  { name: 'Shoply', d: 'An online store inside your app, admin included', img: logo('Shoply'), url: url('Shoply') },
  { name: 'Shield', d: 'Security checks for teams with no security team', img: logo('Shield'), url: url('Shield') },
  { name: 'Alchemy', d: 'Tests, code style and CI from one config', img: logo('Alchemy'), url: url('Alchemy') },
  { name: 'Kata', d: 'Design systems your AI can build with', img: logo('Kata'), url: url('Kata') },
  { name: 'Fetch', d: 'The fetch() you know, on the server', img: logo('Fetch'), url: url('Fetch') },
  { name: 'Seedling', d: 'Command-line tools with the same Leaf feel', img: logo('Seedling'), url: url('Seedling') },
  { name: 'Hana', d: 'React made simple', img: logo('Hana JS'), url: url('Hana JS') },
];
</script>

<template>
  <section>
    <div class="h4-pad" style="padding-top: 72px; padding-bottom: 80px">
      <div class="h4-tc-head">
        <div>
          <p class="h4-flabel" style="font-size: 14px; font-weight: 500; margin-bottom: 10px">The toolchain</p>
          <h2 class="h4-h2 h4-h2-sm">One team. A whole toolchain.</h2>
        </div>
        <a class="h4-link" href="/docs/modules" style="font-size: 14px; font-weight: 500">See every tool <span aria-hidden="true">→</span></a>
      </div>
      <div class="h4-trows">
        <a v-for="t in tools" :key="t.name" class="h4-trow" :href="t.url" target="_blank" rel="noopener">
          <img :src="t.img" alt="" width="28" height="28" class="h4-trow-img" loading="lazy" />
          <span class="h4-trow-n">{{ t.name }}</span>
          <span class="h4-muted h4-trow-d">{{ t.d }}</span>
          <span class="h4-trow-arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </section>
</template>
