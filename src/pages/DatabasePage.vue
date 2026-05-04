<template>
  <section class="section">
    <h2 class="section-title" style="margin-bottom: 24px;">Database</h2>

    <!-- Stats -->
    <div class="db-stats">
      <div class="db-stat">
        <span class="db-stat-value">{{ rows.length }}</span>
        <span class="db-stat-label">Total Records</span>
      </div>
      <div class="db-stat">
        <span class="db-stat-value">{{ paidRows.length }}</span>
        <span class="db-stat-label">Paid</span>
      </div>
      <div class="db-stat">
        <span class="db-stat-value">{{ unpaidRows.length }}</span>
        <span class="db-stat-label">Active</span>
      </div>
      <div class="db-stat accent">
        <span class="db-stat-value">${{ totalRevenue }}</span>
        <span class="db-stat-label">Total Revenue</span>
      </div>
    </div>

    <!-- Divider -->
    <div class="db-divider"></div>

    <!-- Danger zone -->
    <div class="danger-zone">
      <div class="danger-zone-header">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        Danger Zone
      </div>
      <p class="danger-zone-desc">
        Permanently deletes all sales records from the local database. This cannot be undone.
      </p>

      <!-- Default state -->
      <div v-if="!confirming">
        <button class="reset-btn" @click="confirming = true">
          Reset All Data
        </button>
      </div>

      <!-- Confirmation state -->
      <div v-else class="confirm-row">
        <span class="confirm-msg">Are you sure? This will erase all {{ rows.length }} record{{ rows.length !== 1 ? 's' : '' }}.</span>
        <button class="confirm-yes" @click="handleReset">Yes, delete everything</button>
        <button class="confirm-no"  @click="confirming = false">Cancel</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useSalesStore } from '../stores/sales.js'

const { rows, paidRows, unpaidRows, totalRevenue, clearAll } = useSalesStore()

const confirming = ref(false)

async function handleReset() {
  await clearAll()
  confirming.value = false
}
</script>

<style scoped>
.db-stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
  margin-bottom: 28px;
}

.db-stat {
  background: #fff;
  border-radius: 10px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.07);
}

.db-stat.accent .db-stat-value { color: #16a34a; }

.db-stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: -0.02em;
}

.db-stat-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #94a3b8;
}

.db-divider {
  border-top: 1px solid #e2e8f0;
  margin-bottom: 28px;
}

.danger-zone {
  background: #fff;
  border: 1.5px solid #fca5a5;
  border-radius: 10px;
  padding: 20px 24px;
  max-width: 560px;
}

.danger-zone-header {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  color: #dc2626;
  margin-bottom: 8px;
}

.danger-zone-desc {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 18px;
  line-height: 1.5;
}

.reset-btn {
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}

.reset-btn:hover { background: #dc2626; }

.confirm-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.confirm-msg {
  font-size: 13px;
  color: #475569;
  flex: 1;
  min-width: 160px;
}

.confirm-yes {
  background: #ef4444;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
  white-space: nowrap;
}

.confirm-yes:hover { background: #dc2626; }

.confirm-no {
  background: #f1f5f9;
  color: #475569;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.confirm-no:hover { background: #e2e8f0; }
</style>
