<script setup lang="ts">
import { computed, ref } from 'vue';
import { toLines } from './tokens';

const routes = "<?php\n\napp()->get('/bookings', 'BookingsController@index');\napp()->post('/bookings', 'BookingsController@store');";
const right = [
  {
    label: 'Controller',
    name: 'BookingsController.php',
    src: "class BookingsController extends Controller\n{\n    public function store()\n    {\n        $data = request()->validate([\n            'service' => 'string',\n            'time' => 'string',\n        ]);\n\n        $booking = Booking::create($data);\n\n        return response()->json($booking);\n    }\n}",
  },
  {
    label: 'Model',
    name: 'Booking.php',
    src: "class Booking extends Model\n{\n    protected $fillable = ['service', 'time'];\n}",
  },
];
const file = ref(0);
const leftLines = toLines(routes);
const rightLines = computed(() => toLines(right[file.value].src));
</script>

<template>
  <section>
    <div class="h4-dots h4-band">
      <h2 class="h4-h2" style="max-width: 560px">Ask your coding agent for a feature</h2>
      <p class="h4-muted" style="font-size: 15px; max-width: 480px">The files land where they belong and still read cleanly next month.</p>
    </div>
    <div class="h4-pad" style="padding-bottom: 96px">
      <div class="h4-files">
        <div class="h4-files-l">
          <div class="h4-files-bar">
            <span class="h4-ftab">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h9l5 5v11H5z" /><path d="M14 4v5h5" stroke="#E8753A" /></svg>
              routes/_bookings.php
            </span>
          </div>
          <div class="h4-mono h4-code-lite h4-src">
            <div v-for="ln in leftLines" :key="ln.n" class="h4-ln">
              <span class="h4-lnn-l">{{ ln.n }}</span>
              <span><span v-for="(sg, j) in ln.segs" :key="j" :class="sg.c">{{ sg.t }}</span></span>
            </div>
          </div>
        </div>
        <div class="h4-files-r">
          <div class="h4-files-bar" style="justify-content: space-between; padding-right: 8px">
            <span class="h4-ftab">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h9l5 5v11H5z" /><path d="M14 4v5h5" stroke="#E8753A" /></svg>
              {{ right[file].name }}
            </span>
            <div class="h4-segs">
              <button v-for="(f, i) in right" :key="f.label" type="button" class="h4-seg" :class="{ 'h4-seg-on': i === file }" @click="file = i">{{ f.label }}</button>
            </div>
          </div>
          <div class="h4-mono h4-code-lite h4-src">
            <div v-for="ln in rightLines" :key="ln.n" class="h4-ln">
              <span class="h4-lnn-l">{{ ln.n }}</span>
              <span><span v-for="(sg, j) in ln.segs" :key="j" :class="sg.c">{{ sg.t }}</span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
