<script setup lang="ts">
import { ref } from 'vue';

const auth = ref<'sess' | 'jwt'>('sess');
const paid = ref(false);
const valid = ref(false);
const orders = [
  { id: '104', name: 'Emma Carter', total: '$18.98' },
  { id: '107', name: 'Kenji Sato', total: '$9.49' },
  { id: '112', name: 'Sofia Rossi', total: '$26.97' },
];
</script>

<template>
  <section id="modules">
    <div class="h4-pad h4-sec">
      <div class="h4-center-head">
        <h2 class="h4-h2">Everything a product needs, nothing it doesn't</h2>
        <p class="h4-muted" style="font-size: 15px; margin-top: 12px">
          Every module has the same shape, so the whole app stays small enough to hold in your head, and in a context window.
        </p>
      </div>
      <div class="h4-feats">
        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
              <g transform="translate(0 52)">
                <path class="iso-d" d="M20 70l110 55M240 70l-110 55" stroke-dasharray="3 4" />
                <path class="iso-f" d="M130 96l90-45 0 10-90 45-90-45 0-10z" />
                <path class="iso-f" d="M40 51l90 45 90-45-90-45z" />
                <path class="iso-f" d="M130 76l90-45 0 10-90 45-90-45 0-10z" />
                <path class="iso-f" d="M40 31l90 45 90-45-90-45z" />
                <path class="iso-f" d="M130 56l90-45 0 10-90 45-90-45 0-10z" />
                <path class="iso-f" d="M40 11l90 45 90-45-90-45z" />
                <path class="iso-t" d="M110 11l20 10 20-10-20-10z" />
                <circle class="iso-a" cx="130" cy="11" r="6" fill="#E8753A" stroke="none" />
              </g>
            </svg>
          </div>
          <h3>Sign-in</h3>
          <p>Login, sign-up, roles and permissions. Pick sessions or tokens and the code barely changes.</p>
          <div class="h4-mini">
            <div class="h4-segs" style="align-self: flex-start">
              <button type="button" class="h4-seg" :class="{ 'h4-seg-on': auth === 'sess' }" @click="auth = 'sess'">Sessions</button>
              <button type="button" class="h4-seg" :class="{ 'h4-seg-on': auth === 'jwt' }" @click="auth = 'jwt'">Tokens (JWT)</button>
            </div>
            <div class="h4-pill" style="display: flex; justify-content: space-between; gap: 8px">
              <span>Signed in as emma@example.com</span><span class="h4-good">{{ auth === 'jwt' ? 'token issued' : 'session started' }}</span>
            </div>
          </div>
        </div>

        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path class="iso-d" d="M30 150l100-50 100 50" stroke-dasharray="3 4" />
              <path class="iso-f" d="M78 40v90c0 12 23 22 52 22s52-10 52-22V40" />
              <ellipse class="iso-f" cx="130" cy="40" rx="52" ry="20" />
              <path d="M78 70c0 12 23 22 52 22s52-10 52-22" stroke="#E8753A" stroke-width="2" />
              <path d="M78 100c0 12 23 22 52 22s52-10 52-22" />
              <path class="iso-t" d="M200 30h34M200 30l-10 6" />
            </svg>
          </div>
          <h3>Database</h3>
          <p>Fluent queries that read like sentences. MySQL, Postgres, SQLite and more.</p>
          <div class="h4-mini" style="gap: 0; padding: 6px 14px">
            <div class="h4-orders h4-faint" style="font-size: 11px; padding: 6px 0"><span>#</span><span>customer</span><span>total</span><span>status</span></div>
            <div v-for="o in orders" :key="o.id" class="h4-orders" style="font-size: 12px; padding: 6px 0">
              <span class="h4-muted">{{ o.id }}</span><span>{{ o.name }}</span><span>{{ o.total }}</span><span class="h4-good">paid</span>
            </div>
          </div>
        </div>

        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
              <path class="iso-d" d="M20 140l110-55 110 55" stroke-dasharray="3 4" />
              <path class="iso-f" d="M40 100l100-50 80 40-100 50z" />
              <path class="iso-f" d="M40 100v8l80 40v-8M120 148l100-50v-8" />
              <path class="iso-t" d="M60 96l100-50" />
              <path d="M108 118l22-11 12 6-22 11z" fill="#E8753A" stroke="#E8753A" />
              <path class="iso-f" d="M60 70l100-50 60 30-100 50z" opacity=".9" />
              <path class="iso-t" d="M84 72l40-20" />
            </svg>
          </div>
          <h3>Payments</h3>
          <p>One-off charges and subscriptions, with the checkout wired up for you.</p>
          <div class="h4-mini">
            <div style="display: flex; justify-content: space-between; font-size: 13px"><span class="h4-muted">Studio Nala · deposit</span><b style="font-weight: 600">$20.00</b></div>
            <button type="button" class="h4-pay" :class="{ 'h4-pay-done': paid }" @click="paid = !paid">{{ paid ? 'Paid' : 'Pay deposit' }}</button>
          </div>
        </div>

        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
              <path class="iso-d" d="M10 130l240-0" stroke-dasharray="3 4" />
              <path class="iso-f" d="M50 70l26-13 26 13-26 13z" />
              <path class="iso-f" d="M24 70v30l26 13V83zM50 113l26-13V70L50 83z" transform="translate(26 0)" />
              <path class="iso-f" d="M120 70l26-13 26 13-26 13z" />
              <path class="iso-f" d="M94 70v30l26 13V83zM120 113l26-13V70l-26 13z" transform="translate(26 0)" />
              <path class="iso-f" d="M190 70l26-13 26 13-26 13z" stroke="#E8753A" />
              <path class="iso-f" d="M164 70v30l26 13V83zM190 113l26-13V70l-26 13z" transform="translate(26 0)" stroke="#E8753A" />
              <path class="iso-t" d="M106 92h14M176 92h14" />
              <circle class="iso-a" cx="216" cy="70" r="4" fill="#E8753A" stroke="none" />
            </svg>
          </div>
          <h3>Background jobs</h3>
          <p>Send receipts, resize images or sync data without making anyone wait.</p>
          <div class="h4-mini" style="gap: 6px">
            <div class="h4-jobrow"><span class="h4-mono">SendReceipt · order 104</span><span class="h4-jb">done</span></div>
            <div class="h4-jobrow"><span class="h4-mono">ResizePhotos · 12 images</span><span class="h4-jb" style="animation-delay: -2s">done</span></div>
            <div class="h4-jobrow"><span class="h4-mono">SyncInventory · nightly</span><span class="h4-jb" style="animation-delay: -4s">done</span></div>
          </div>
        </div>

        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
              <path class="iso-d" d="M20 150l110-55 110 55" stroke-dasharray="3 4" />
              <path class="iso-f" d="M40 105l90-45 90 45-90 45z" />
              <path class="iso-f" d="M40 105v10l90 45v-10M130 160l90-45v-10" />
              <path class="iso-f" d="M70 98l50-25 22 11-50 25z" />
              <path class="iso-f" d="M92 116l50-25 22 11-50 25z" stroke="#E8753A" />
              <path class="iso-t" d="M78 99l30-15M100 117l30-15" />
              <path d="M168 62l10 8 20-22" stroke="#E8753A" stroke-width="2.4" stroke-linecap="round" />
            </svg>
          </div>
          <h3>Validation</h3>
          <p>Check what comes in with rules that read like plain English, and send back errors people can act on.</p>
          <div class="h4-mini" style="gap: 8px">
            <div class="h4-pill" style="display: flex; justify-content: space-between; gap: 8px">
              <span class="h4-mono" style="font-size: 12px">{{ valid ? 'emma@example.com' : 'emma@example' }}</span>
              <span :class="valid ? 'h4-good' : 'h4-bad'" style="font-size: 12px">{{ valid ? 'passes: email' : 'must be a valid email' }}</span>
            </div>
            <button type="button" class="h4-ghostbtn" @click="valid = !valid">{{ valid ? 'Try a bad one' : 'Fix the typo' }}</button>
          </div>
        </div>

        <div class="h4-feat">
          <div class="h4-iso">
            <svg width="140" height="92" viewBox="0 0 260 170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
              <path class="iso-d" d="M20 150l110-55 110 55" stroke-dasharray="3 4" />
              <path class="iso-f" d="M40 110l50-25 40 20 50-25 40 20-50 25-40-20-50 25z" />
              <path class="iso-t" d="M90 85l40 20M130 105l50-25M130 105v0" />
              <path class="iso-t" d="M60 112l26-13M150 106l26-13" />
              <path d="M130 105v-58" stroke="#E8753A" />
              <circle class="iso-f" cx="130" cy="40" r="9" stroke="#E8753A" stroke-width="2" />
              <circle class="iso-a" cx="130" cy="40" r="3.5" fill="#E8753A" stroke="none" />
            </svg>
          </div>
          <h3>A map for your agent</h3>
          <p>Every project keeps a short map your agent reads first, so its code lands where you'd have put it.</p>
          <div class="h4-mini">
            <div class="h4-snip">
              <div><span class="h4-muted">app/</span></div>
              <div>&nbsp;&nbsp;<span class="h4-dir">controllers/</span>&nbsp;&nbsp;BookingsController.php</div>
              <div>&nbsp;&nbsp;<span class="h4-dir">models/</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Booking.php</div>
              <div>&nbsp;&nbsp;<span class="h4-dir">routes/</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;_bookings.php</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
