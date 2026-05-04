<template>
  <section class="section">
    <div class="section-header">
      <h2 class="section-title">Sales Records</h2>
      <button class="print-btn" @click="printSheet">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="6 9 6 2 18 2 18 9"/>
          <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
          <rect x="6" y="14" width="12" height="8"/>
        </svg>
        Print / PDF
      </button>
    </div>

    <div v-if="rows.length === 0" class="empty-state">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
      <p>No sales recorded yet</p>
    </div>

    <div v-else class="table-scroll">
      <table class="records-table">
        <thead>
          <tr>
            <th>Tab</th>
            <th>Date</th>
            <th>Types</th>
            <th>Items</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>PMT</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>

        <TransitionGroup name="trow" tag="tbody" appear @enter="onEnter">
          <tr
            v-for="row in rows"
            :key="row.id"
            :class="{ 'tr-paid': row.paid }"
          >
            <td class="td-tab">{{ row.tabName || '—' }}</td>
            <td class="td-date">{{ formatDate(row.date) }}</td>
            <td class="td-types">
              <span v-for="t in activeTypes(row)" :key="t" class="type-badge">{{ t }}</span>
              <span v-if="activeTypes(row).length === 0" class="td-empty">—</span>
            </td>
            <td class="td-items">
              <div v-for="item in row.items" :key="item.id" class="item-line">
                <span class="item-name">{{ item.description || '—' }}</span>
                <span class="item-meta">×{{ item.quantity }}  ${{ (item.amount || 0).toFixed(2) }}</span>
              </div>
            </td>
            <td class="td-num">{{ rowTotalQty(row) }}</td>
            <td class="td-num">${{ rowTotalAmount(row) }}</td>
            <td class="td-center">
              <span v-if="row.payment" class="pmt-badge" :class="row.payment.toLowerCase()">{{ row.payment }}</span>
              <span v-else class="td-empty">—</span>
            </td>
            <td class="td-center">
              <span class="status-badge" :class="row.paid ? 'badge-paid' : 'badge-unpaid'">
                {{ row.paid ? 'Paid' : 'Unpaid' }}
              </span>
            </td>
            <td class="td-action">
              <button
                v-if="row.paid"
                class="tbl-reopen"
                @click="reopenRow(row.id)"
                title="Reopen tab"
              >↩</button>
              <button class="tbl-delete" @click="removeRow(row.id)" title="Delete">×</button>
            </td>
          </tr>
        </TransitionGroup>

        <tfoot>
          <tr class="totals-row">
            <td colspan="4" class="totals-label">Daily Total</td>
            <td class="td-num">{{ totalQty }}</td>
            <td class="td-num">${{ totalRevenue }}</td>
            <td colspan="3"></td>
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useSalesStore } from '../stores/sales.js'

const {
  rows, totalQty, totalRevenue,
  rowTotalQty, rowTotalAmount,
  activeTypes, formatDate,
  removeRow, reopenRow,
} = useSalesStore()

const settled = ref(false)
onMounted(() => nextTick(() => { settled.value = true }))

function onEnter(el) {
  const delay = settled.value
    ? 0
    : [...el.parentElement.children].indexOf(el) * 40
  el.style.setProperty('--stagger-delay', `${delay}ms`)
}

function printSheet() { window.print() }
</script>
