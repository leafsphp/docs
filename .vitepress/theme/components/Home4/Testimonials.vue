<script setup lang="ts">
const quotes = [
  { text: '“Building with Leaf has been the most simple and straightforward approach to getting an app production ready”', who: '@cr34t1ve' },
  { text: '“Leaf has been a great choice for us as it allows us to build our APIs really fast, giving us time to focus on what we want: the design and experience of our projects.”', who: '@raregoodsonly' },
  { text: '“It gives the essentials to start building right away, with the flexibility to add exactly the features you need, precisely when you need them.”', who: '@andrewdmaclean' },
  { text: '“I just don\'t "get" the major frameworks and to me I want something simple which I can add to if needed and now I come across Leaf. Wow.”', who: '@jamie-syon' },
  { text: '“Clean, well organized and the MVC versión is just great!!!”', who: '@carlos_cardenas1' },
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
            <span class="h4-avatar">SB</span>
            <span><span style="display: block; font-weight: 600">Selasi Bansa</span><span class="h4-muted">@sdotb · Leaf 5 alpha</span></span>
          </figcaption>
        </figure>
        <figure v-for="q in quotes" :key="q.who" class="h4-qcell">
          <blockquote style="font-size: 14px; line-height: 1.6">{{ q.text }}</blockquote>
          <figcaption class="h4-muted" style="font-size: 13px">{{ q.who }}</figcaption>
        </figure>
        <a class="h4-qcell h4-qcta" href="https://discord.gg/Pkrm9NJPE3" target="_blank" rel="noopener">
          <span>Shipped something with Leaf? Show us in the Discord <span aria-hidden="true">→</span></span>
        </a>
      </div>
    </div>
  </section>
</template>
