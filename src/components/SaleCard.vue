<template>
  <div class="sale-card" :class="{ 'sale-card--paid': row.paid }">

    <!-- ── Header: tab name + date + delete ── -->
    <div class="card-header">
      <span class="status-dot" :class="row.paid ? 'dot-paid' : 'dot-unpaid'"></span>
      <input
        v-model="row.tabName"
        class="tab-name-input"
        placeholder="Tab name / Customer…"
        maxlength="48"
      />
      <input type="date" v-model="row.date" class="date-input" />
      <button class="icon-delete" @click="$emit('remove')" title="Delete">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14H6L5 6"/>
          <path d="M10 11v6m4-6v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>

    <!-- ── Product type chips ── -->
    <div class="card-field">
      <span class="field-label">Product Type</span>
      <div class="type-chips">
        <label
          v-for="type in productTypes"
          :key="type.key"
          class="type-chip"
          :class="{ active: row.types[type.key] }"
        >
          <input type="checkbox" v-model="row.types[type.key]" />
          {{ type.label }}
        </label>
      </div>
    </div>

    <!-- ── Line items ── -->
    <div class="card-field">
      <span class="field-label">Items</span>

      <div class="items-list">
        <div v-for="(item, i) in row.items" :key="item.id" class="item-row">
          <!-- Product select -->
          <ProductSelect v-model="item.description" class="item-product" />

          <!-- Qty control -->
          <div class="qty-control">
            <button class="qty-btn" @click="item.quantity = Math.max(0, (item.quantity || 0) - 1)">−</button>
            <input type="number" v-model.number="item.quantity" min="0" class="qty-input" />
            <button class="qty-btn" @click="item.quantity = (item.quantity || 0) + 1">+</button>
          </div>

          <!-- Amount -->
          <div class="amount-wrap">
            <span class="dollar-sign">$</span>
            <input
              type="number"
              v-model.number="item.amount"
              min="0"
              step="0.01"
              placeholder="0.00"
              class="amount-input"
            />
          </div>

          <!-- Remove item -->
          <button
            class="remove-item"
            @click="removeItem(i)"
            :disabled="row.items.length === 1"
            title="Remove item"
          >×</button>
        </div>
      </div>

      <div class="items-footer">
        <button class="add-item-btn" @click="addItem">+ Add Item</button>
        <span class="card-total">Total: <strong>${{ cardTotal }}</strong></span>
      </div>
    </div>

    <!-- ── Footer: PMT + Paid ── -->
    <div class="card-footer">
      <div class="footer-left">
        <span class="field-label" style="margin-bottom:0; margin-right:8px;">PMT</span>
        <select v-model="row.payment" class="pmt-select">
          <option value="">—</option>
          <option value="CC">CC – Card</option>
          <option value="CA">CA – Cash</option>
        </select>
      </div>

      <label class="paid-toggle" :class="{ checked: row.paid }">
        <input type="checkbox" v-model="row.paid" />
        <span class="paid-toggle-box">
          <svg v-if="row.paid" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </span>
        <span class="paid-toggle-label">{{ row.paid ? 'Paid' : 'Mark as Paid' }}</span>
      </label>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import ProductSelect from './ProductSelect.vue'

const props = defineProps({ row: { type: Object, required: true } })
defineEmits(['remove'])

const productTypes = [
  { key: 'p', label: 'Powder' },
  { key: 'c', label: 'Capsules' },
  { key: 'k', label: 'Kava' },
  { key: 'e', label: 'Extract' },
  { key: 's', label: 'Shot' },
]

function newItem() {
  return { id: Date.now() + Math.random(), description: '', quantity: 1, amount: null }
}

function addItem()      { props.row.items.push(newItem()) }
function removeItem(i)  { if (props.row.items.length > 1) props.row.items.splice(i, 1) }

const cardTotal = computed(() => {
  const t = props.row.items.reduce((s, item) => s + (item.amount || 0), 0)
  return t.toFixed(2)
})
</script>

<style scoped>
.sale-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: box-shadow 0.2s, opacity 0.2s;
}

.sale-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.08); }
.sale-card--paid { opacity: 0.5; }

/* Header */
.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot-unpaid { background: #f59e0b; }
.dot-paid   { background: #22c55e; }

.tab-name-input {
  flex: 1;
  border: none;
  border-bottom: 1.5px solid #e2e8f0;
  border-radius: 0;
  padding: 3px 2px;
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
  outline: none;
  background: transparent;
  transition: border-color 0.15s;
  min-width: 0;
}
.tab-name-input::placeholder { color: #cbd5e1; font-weight: 400; }
.tab-name-input:focus { border-bottom-color: #3b82f6; }

.date-input {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  border: none;
  background: transparent;
  outline: none;
  cursor: pointer;
  flex-shrink: 0;
}
.date-input:focus { text-decoration: underline; }

.icon-delete {
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  transition: color 0.15s, background 0.15s;
}
.icon-delete:hover { color: #ef4444; background: #fef2f2; }

/* Fields */
.card-field { display: flex; flex-direction: column; gap: 6px; }

.field-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

/* Type chips */
.type-chips { display: flex; flex-wrap: wrap; gap: 5px; }

.type-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1.5px solid #e2e8f0;
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  user-select: none;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}
.type-chip input { display: none; }
.type-chip.active { background: #dbeafe; border-color: #3b82f6; color: #1d4ed8; font-weight: 700; }

/* Items list */
.items-list { display: flex; flex-direction: column; gap: 6px; }

.item-row {
  display: grid;
  grid-template-columns: 1fr 112px 100px 24px;
  gap: 6px;
  align-items: center;
}

.qty-control {
  display: flex;
  align-items: center;
  gap: 3px;
}

.qty-btn {
  width: 26px;
  height: 26px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 5px;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.1s, border-color 0.1s;
}
.qty-btn:hover { background: #eff6ff; border-color: #3b82f6; color: #1d4ed8; }

.qty-input {
  width: 36px;
  text-align: center;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  padding: 3px 2px;
  font-size: 13px;
  font-weight: 600;
  outline: none;
  background: #fff;
}
.qty-input:focus { border-color: #3b82f6; }
.qty-input::-webkit-inner-spin-button { -webkit-appearance: none; }

.amount-wrap {
  display: flex;
  align-items: center;
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
  transition: border-color 0.15s;
}
.amount-wrap:focus-within { border-color: #3b82f6; }

.dollar-sign {
  padding: 0 5px;
  font-size: 12px;
  font-weight: 700;
  color: #94a3b8;
  background: #f8fafc;
  border-right: 1.5px solid #e2e8f0;
  align-self: stretch;
  display: flex;
  align-items: center;
}

.amount-input {
  border: none;
  outline: none;
  padding: 4px 6px;
  font-size: 13px;
  width: 100%;
  background: transparent;
}
.amount-input::-webkit-inner-spin-button { -webkit-appearance: none; }

.remove-item {
  background: none;
  border: none;
  font-size: 17px;
  color: #cbd5e1;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: color 0.15s;
  text-align: center;
}
.remove-item:not(:disabled):hover { color: #ef4444; }
.remove-item:disabled { opacity: 0.3; cursor: default; }

/* Items footer */
.items-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.add-item-btn {
  background: none;
  border: 1.5px dashed #cbd5e1;
  border-radius: 6px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}
.add-item-btn:hover { border-color: #3b82f6; color: #1d4ed8; }

.card-total {
  font-size: 13px;
  color: #475569;
}
.card-total strong { color: #1e293b; font-size: 15px; }

/* Footer */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
}

.footer-left {
  display: flex;
  align-items: center;
}

.pmt-select {
  border: 1.5px solid #e2e8f0;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 13px;
  background: #fff;
  outline: none;
  cursor: pointer;
  transition: border-color 0.15s;
}
.pmt-select:focus { border-color: #3b82f6; }

/* Paid toggle */
.paid-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  user-select: none;
}
.paid-toggle input { display: none; }

.paid-toggle-box {
  width: 17px;
  height: 17px;
  border-radius: 4px;
  border: 2px solid #cbd5e1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, border-color 0.15s;
  flex-shrink: 0;
}
.paid-toggle.checked .paid-toggle-box { background: #22c55e; border-color: #22c55e; color: #fff; }

.paid-toggle-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  transition: color 0.15s;
}
.paid-toggle.checked .paid-toggle-label { color: #16a34a; }
</style>
