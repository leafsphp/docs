<script setup>
// Homepage direction I1 (Dec 2026): Vite-style split hero with sponsors right
// under it, Livewire-style feature grid, module tabs, real showcase wall.
import Hero from '../Home4/Hero.vue';
import Sponsors from '../Home4/Sponsors.vue';
import CodeBand from '../Home4/CodeBand.vue';
import Features from '../Home4/Features.vue';
import Costs from '../Home4/Costs.vue';
import Modules from '../Home4/Modules.vue';
import OneCommand from '../Home4/OneCommand.vue';
import Frontends from '../Home4/Frontends.vue';
import Showcase from '../Home4/Showcase.vue';
import Testimonials from '../Home4/Testimonials.vue';
import Toolchain from '../Home4/Toolchain.vue';
import Newsletter from '../Home4/Newsletter.vue';
import FinalCta from '../Home4/FinalCta.vue';
import SiteFooter from '../Home3/SiteFooter.vue';
import '../Home3/home3.css';
import '../Home4/home4.css';
</script>

<template>
  <div class="lf">
    <div class="home-shell h4">
      <Hero />
      <Sponsors />
      <CodeBand />
      <Features />
      <Costs />
      <Modules />
      <OneCommand />
      <Frontends />
      <Showcase />
      <Testimonials />
      <Toolchain />
      <Newsletter />
      <FinalCta />
      <SiteFooter />
    </div>
  </div>
</template>

<style>
.VPContent.is-home .vp-doc.container {
  padding-left: 0 !important;
  padding-right: 0 !important;
  max-width: unset !important;
}

.VPHome {
  margin-bottom: 0 !important;
  padding-bottom: 0 !important;
}

/* guide rails: a bordered container running the full page, sections divided
   by hairlines that meet the rails */
.home-shell {
  margin: 0 auto;
  width: 100%;
  max-width: 82rem;
}

@media (min-width: 960px) {
  .home-shell {
    border-left: 1px solid var(--lf-line);
    border-right: 1px solid var(--lf-line);
  }
}

.home-shell > * + * {
  border-top: 1px solid var(--lf-line);
}
</style>
