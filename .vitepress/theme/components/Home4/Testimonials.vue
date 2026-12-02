<script setup lang="ts">
const quotes = [
  { text: '“Building with Leaf has been the most simple and straightforward approach to getting an app production ready”', name: 'Desmond Sofua', who: '@cr34t1ve', url: 'https://github.com/cr34t1ve', img: 'https://avatars.githubusercontent.com/u/37486330?v=4' },
  { text: '“Leaf has been a great choice for us as it allows us to build our APIs really fast, giving us time to focus on what we want: the design and experience of our projects.”', name: 'Rare Goods Only', who: '@raregoodsonly', url: 'https://raregoodsonly.webflow.io/', img: 'https://pbs.twimg.com/profile_images/1671450894448177160/4R8HRGR8_400x400.jpg' },
  { text: '“It gives the essentials to start building right away, with the flexibility to add exactly the features you need, precisely when you need them.”', name: 'Andrew MacLean', who: '@andrewdmaclean', url: 'https://github.com/andrewdmaclean', img: 'https://avatars.githubusercontent.com/u/26526271?v=4' },
  { text: '“I just don\'t "get" the major frameworks and to me I want something simple which I can add to if needed and now I come across Leaf. Wow.”', name: 'jamie-syon', who: '@jamie-syon', url: 'https://github.com/jamie-syon', img: 'https://avatars.githubusercontent.com/u/86834565?v=4' },
  { text: '“Clean, well organized and the MVC versión is just great!!!”', name: 'Carlos Cárdenas', who: '@carlos_cardenas1', url: 'https://www.producthunt.com/@carlos_cardenas1', img: 'https://ph-avatars.imgix.net/2028422/original?auto=format&auto=compress&codec=mozjpeg&cs=strip&w=120&h=120&fit=crop&dpr=2' },
];
</script>

<template>
  <section id="showcase" class="h4-soft h4-quotes">
    <div class="h4-pad" style="padding-top: 88px; padding-bottom: 88px">
      <div class="h4-t-head">
        <div style="max-width: 460px">
          <h2 class="h4-h2">People are shipping real things with it</h2>
          <p class="h4-muted" style="font-size: 15px; margin-top: 12px">Releases drop in the Discord first. Come show what you're shipping.</p>
        </div>
        <div style="display: flex; gap: 40px">
          <div><b class="h4-stat">810K+</b><span class="h4-muted" style="font-size: 13px">installs</span></div>
          <div><b class="h4-stat">1.3k</b><span class="h4-muted" style="font-size: 13px">GitHub stars</span></div>
        </div>
      </div>
      <div class="h4-qgrid">
        <figure class="h4-qcell h4-qfeat">
          <blockquote class="h4-qfeat-text">
            “This is my first experience with PHP, I tried Leaf 5 out in the alpha with Claude code, and was genuinely impressed. I got my entire school project complete in a matter of minutes, especially the billing part.”
          </blockquote>
          <figcaption style="display: flex; gap: 10px; align-items: center; font-size: 13px">
            <img class="h4-qimg h4-qimg-lg" src="https://ugc.production.linktr.ee/ac5c6b9d-c474-46c4-9e3f-c0a2dcb91bdd_IMG-1186.jpeg?io=true&size=avatar-v3_0" alt="" width="44" height="44" loading="lazy" />
            <span><a href="https://linktr.ee/iiTzDot" target="_blank" rel="noopener" class="h4-qname">Selasi Bansa</a><span class="h4-muted">@sdotb · Leaf 5 alpha</span></span>
          </figcaption>
        </figure>
        <figure v-for="q in quotes" :key="q.who" class="h4-qcell">
          <blockquote style="font-size: 14px; line-height: 1.6">{{ q.text }}</blockquote>
          <figcaption style="display: flex; gap: 10px; align-items: center; font-size: 13px">
            <img class="h4-qimg" :src="q.img" alt="" width="36" height="36" loading="lazy" />
            <span><a :href="q.url" target="_blank" rel="noopener" class="h4-qname">{{ q.name }}</a><span class="h4-muted">{{ q.who }}</span></span>
          </figcaption>
        </figure>
        <a class="h4-qcell h4-qcta" href="https://discord.gg/Pkrm9NJPE3" target="_blank" rel="noopener">
          <span>Shipped something with Leaf? Show us in the Discord <span aria-hidden="true">→</span></span>
        </a>
      </div>
    </div>
  </section>
</template>
