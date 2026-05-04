import { ref, computed, watch } from 'vue'
import db from '../db/index.js'

function todayISO() {
  return new Date().toISOString().split('T')[0]
}

export function newItem() {
  return { id: Date.now() + Math.random(), description: '', quantity: 1, amount: null }
}

export function newRow() {
  return {
    id: Date.now() + Math.random(),
    date: todayISO(),
    tabName: '',
    types: { p: false, c: false, k: false, e: false, s: false },
    items: [newItem()],
    payment: '',
    paid: false,
  }
}

// Strip Vue reactivity proxies before writing to IndexedDB
function toPlain(val) {
  return JSON.parse(JSON.stringify(val))
}

// Simple debounce — prevents a write on every keystroke
function debounce(fn, ms) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms) }
}

// ── Singleton state ──────────────────────────────────────────────────────────
const rows = ref([])
const ready = ref(false)   // true once initial DB load completes

// Load all saved sales on startup
db.sales.toArray().then(saved => {
  rows.value = saved.length ? saved : [newRow()]
  ready.value = true
})

// Persist all rows to DB whenever anything changes (debounced 600ms)
const syncToDB = debounce(async () => {
  const plain = toPlain(rows.value)
  await db.sales.bulkPut(plain)
}, 600)

watch(rows, syncToDB, { deep: true })
// ─────────────────────────────────────────────────────────────────────────────

export function useSalesStore() {
  const unpaidRows = computed(() => rows.value.filter(r => !r.paid))
  const paidRows   = computed(() => rows.value.filter(r =>  r.paid))

  const totalQty = computed(() =>
    rows.value.reduce((s, r) => s + r.items.reduce((si, i) => si + (i.quantity || 0), 0), 0)
  )

  const totalRevenue = computed(() => {
    const t = rows.value.reduce((s, r) => s + r.items.reduce((si, i) => si + (i.amount || 0), 0), 0)
    return t.toFixed(2)
  })

  function rowTotalQty(row)    { return row.items.reduce((s, i) => s + (i.quantity || 0), 0) }
  function rowTotalAmount(row) { return row.items.reduce((s, i) => s + (i.amount   || 0), 0).toFixed(2) }

  const typeLabels = { p: 'Powder', c: 'Caps', k: 'Kava', e: 'Extract', s: 'Shot' }
  function activeTypes(row) {
    return Object.entries(row.types).filter(([, v]) => v).map(([k]) => typeLabels[k])
  }

  function formatDate(iso) {
    if (!iso) return '—'
    const [y, m, d] = iso.split('-')
    return `${m}/${d}/${y}`
  }

  function addRow() { rows.value.push(newRow()) }

  async function removeRow(id) {
    rows.value = rows.value.filter(r => r.id !== id)
    await db.sales.delete(id)
  }

  function reopenRow(id) {
    const r = rows.value.find(r => r.id === id)
    if (r) r.paid = false
  }

  async function clearAll() {
    await db.sales.clear()
    rows.value = [newRow()]
  }

  return {
    rows, ready, unpaidRows, paidRows,
    totalQty, totalRevenue,
    rowTotalQty, rowTotalAmount,
    activeTypes, formatDate,
    addRow, removeRow, reopenRow, clearAll,
  }
}
