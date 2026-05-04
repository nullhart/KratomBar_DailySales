<template>
  <div class="section">
    <h2 class="section-title" style="margin-bottom: 24px;">Reports</h2>

    <div class="reports-grid">

      <!-- ── Best Selling Products ── -->
      <div class="report-card report-card--tall">
        <div class="report-card-header">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Best Selling Products
        </div>

        <div v-if="bestSellers.length === 0" class="report-empty">No sales recorded yet.</div>
        <TransitionGroup v-else name="seller" tag="div" class="sellers-list" appear @enter="onSellerEnter">
          <div v-for="(item, i) in bestSellers" :key="item.name" class="seller-row">
            <span class="seller-rank" :class="i < 3 ? `rank-${i}` : ''">{{ i + 1 }}</span>
            <span class="seller-name">{{ item.name }}</span>
            <span class="seller-bar-wrap">
              <span
                class="seller-bar"
                :style="{ width: (item.qty / bestSellers[0].qty * 100) + '%' }"
              ></span>
            </span>
            <span class="seller-qty">{{ item.qty }}</span>
          </div>
        </TransitionGroup>
      </div>

      <div class="reports-col">

        <!-- ── Largest Transaction ── -->
        <div class="report-card">
          <div class="report-card-header">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            Largest Transaction
          </div>

          <div v-if="!largestTransaction" class="report-empty">No transactions yet.</div>
          <div v-else class="largest-wrap">
            <div class="largest-amount">${{ largestTransaction.total.toFixed(2) }}</div>
            <div class="largest-meta">
              <span class="largest-tab">{{ largestTransaction.tabName || 'Unnamed Tab' }}</span>
              <span class="largest-date">{{ formatDate(largestTransaction.date) }}</span>
            </div>
            <div class="largest-items">
              <div v-for="item in largestTransaction.items" :key="item.id" class="largest-item-line">
                <span>{{ item.description || '—' }}</span>
                <span class="item-meta">×{{ item.quantity }}  ${{ (item.amount || 0).toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ── Unpaid Tabs ── -->
        <div class="report-card">
          <div class="report-card-header">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            Unpaid Tabs
            <span v-if="unpaidTabs.length" class="report-badge">{{ unpaidTabs.length }}</span>
          </div>

          <div v-if="unpaidTabs.length === 0" class="report-empty">All tabs are paid.</div>
          <div v-else class="unpaid-list">
            <div v-for="row in unpaidTabs" :key="row.id" class="unpaid-row">
              <div class="unpaid-left">
                <span class="unpaid-dot"></span>
                <div>
                  <div class="unpaid-name">{{ row.tabName || 'Unnamed Tab' }}</div>
                  <div class="unpaid-date">{{ formatDate(row.date) }}</div>
                </div>
              </div>
              <span class="unpaid-amount">${{ rowTotal(row).toFixed(2) }}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { useSalesStore } from '../stores/sales.js'

const settled = ref(false)
onMounted(() => nextTick(() => { settled.value = true }))

function onSellerEnter(el) {
  const delay = settled.value
    ? 0
    : [...el.parentElement.children].indexOf(el) * 35 + 200
  el.style.setProperty('--seller-delay', `${delay}ms`)
}

const { rows, formatDate } = useSalesStore()

function rowTotal(row) {
  return row.items.reduce((s, i) => s + (i.amount || 0), 0)
}

const bestSellers = computed(() => {
  const counts = {}
  for (const row of rows.value) {
    for (const item of row.items) {
      if (!item.description) continue
      counts[item.description] = (counts[item.description] || 0) + (item.quantity || 0)
    }
  }
  return Object.entries(counts)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
})

const largestTransaction = computed(() => {
  if (!rows.value.length) return null
  return rows.value
    .map(r => ({ ...r, total: rowTotal(r) }))
    .reduce((max, r) => (r.total > max.total ? r : max))
})

const unpaidTabs = computed(() =>
  rows.value.filter(r => !r.paid)
)
</script>

<style scoped>
/* ── Card slide-in on mount ── */
@keyframes card-slide-in {
  from { opacity: 0; transform: translateX(-44px); }
  to   { opacity: 1; transform: translateX(0); }
}

.report-card {
  animation: card-slide-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Stagger: left tall card first, then right column cards */
.reports-grid > .report-card         { animation-delay: 0ms;   }
.reports-col  > .report-card:nth-child(1) { animation-delay: 80ms;  }
.reports-col  > .report-card:nth-child(2) { animation-delay: 160ms; }

/* ── Best-seller row transitions ── */
.seller-enter-active {
  transition: opacity 0.32s ease, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: var(--seller-delay, 0ms);
}
.seller-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.seller-enter-from { opacity: 0; transform: translateX(-32px); }
.seller-leave-to   { opacity: 0; transform: translateX(32px);  }

.reports-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 16px;
  align-items: start;
}

.reports-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.report-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.07);
  padding: 20px;
}

.report-card--tall { min-height: 360px; }

.report-card-header {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #64748b;
  margin-bottom: 16px;
}

.report-badge {
  background: #f59e0b;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 999px;
  padding: 1px 6px;
  line-height: 1.6;
  margin-left: 2px;
}

.report-empty {
  font-size: 13px;
  color: #94a3b8;
  padding: 12px 0;
}

/* ── Best sellers ── */
.sellers-list { display: flex; flex-direction: column; gap: 8px; }

.seller-row {
  display: grid;
  grid-template-columns: 26px 1fr 80px 36px;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.seller-rank {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #f1f5f9;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rank-0 { background: #fef3c7; color: #b45309; }
.rank-1 { background: #e2e8f0; color: #475569; }
.rank-2 { background: #fde8d8; color: #9a3412; }

.seller-name {
  color: #1e293b;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.seller-bar-wrap {
  background: #f1f5f9;
  border-radius: 999px;
  height: 6px;
  overflow: hidden;
}

.seller-bar {
  display: block;
  height: 100%;
  background: #3b82f6;
  border-radius: 999px;
  transition: width 0.4s ease;
}

.seller-qty {
  text-align: right;
  font-weight: 700;
  color: #1e293b;
  font-variant-numeric: tabular-nums;
}

/* ── Largest transaction ── */
.largest-wrap { display: flex; flex-direction: column; gap: 10px; }

.largest-amount {
  font-size: 32px;
  font-weight: 800;
  color: #16a34a;
  letter-spacing: -0.03em;
  line-height: 1;
}

.largest-meta {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.largest-tab  { font-size: 14px; font-weight: 700; color: #1e293b; }
.largest-date { font-size: 12px; color: #94a3b8; }

.largest-items {
  border-top: 1px solid #f1f5f9;
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.largest-item-line {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #475569;
}

.item-meta { color: #94a3b8; white-space: nowrap; }

/* ── Unpaid tabs ── */
.unpaid-list { display: flex; flex-direction: column; gap: 1px; }

.unpaid-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f8fafc;
}

.unpaid-row:last-child { border-bottom: none; }

.unpaid-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.unpaid-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f59e0b;
  flex-shrink: 0;
}

.unpaid-name { font-size: 13px; font-weight: 600; color: #1e293b; }
.unpaid-date { font-size: 11px; color: #94a3b8; margin-top: 1px; }
.unpaid-amount { font-size: 13px; font-weight: 700; color: #475569; white-space: nowrap; }

/* ── Responsive ── */
@media (max-width: 760px) {
  .reports-grid { grid-template-columns: 1fr; }
}
</style>
