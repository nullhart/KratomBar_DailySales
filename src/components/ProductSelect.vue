<template>
  <div class="ps-wrap" ref="root">
    <input
      ref="inputEl"
      v-model="query"
      class="ps-input"
      placeholder="Search product…"
      @focus="onFocus"
      @blur="onBlur"
      @keydown.escape.prevent="open = false"
      @keydown.enter.prevent="selectFirst"
    />
    <Teleport to="body">
      <div v-if="open && filtered.length" class="ps-dropdown" :style="dropStyle">
        <div
          v-for="p in filtered"
          :key="p.id"
          class="ps-option"
          :class="{ 'ps-active': modelValue === p.name }"
          @mousedown.prevent="pick(p.name)"
        >
          <span class="ps-check">{{ modelValue === p.name ? '✓' : '' }}</span>
          {{ p.name }}
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { products } from '../data/products.js'

const props = defineProps({ modelValue: { type: String, default: '' } })
const emit  = defineEmits(['update:modelValue'])

const open     = ref(false)
const query    = ref(props.modelValue)
const root     = ref(null)
const dropStyle = ref({})

watch(() => props.modelValue, v => { if (!open.value) query.value = v })

const filtered = computed(() => {
  const q = query.value.toLowerCase().trim()
  return q ? products.filter(p => p.name.toLowerCase().includes(q)) : products
})

function onFocus() {
  open.value = true
  positionDrop()
}

function onBlur() {
  setTimeout(() => {
    open.value = false
    query.value = props.modelValue
  }, 150)
}

function pick(name) {
  emit('update:modelValue', name)
  query.value = name
  open.value  = false
}

function selectFirst() {
  if (filtered.value.length) pick(filtered.value[0].name)
}

function positionDrop() {
  if (!root.value) return
  const r = root.value.getBoundingClientRect()
  dropStyle.value = {
    position: 'fixed',
    top:   `${r.bottom + 2}px`,
    left:  `${r.left}px`,
    width: `${r.width}px`,
    zIndex: 9999,
  }
}

watch(open, v => { if (v) nextTick(positionDrop) })
</script>

<style scoped>
.ps-wrap  { position: relative; width: 100%; }

.ps-input {
  width: 100%;
  border: 1.5px solid #cbd5e1;
  border-radius: 6px;
  padding: 5px 8px;
  font-size: 13px;
  outline: none;
  background: #fff;
  transition: border-color 0.15s;
}

.ps-input:focus { border-color: #3b82f6; }
</style>

<style>
/* Teleported — unscoped */
.ps-dropdown {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  max-height: 200px;
  overflow-y: auto;
}

.ps-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.1s;
}

.ps-option:hover   { background: #eff6ff; }
.ps-option.ps-active { background: #dbeafe; font-weight: 600; color: #1e40af; }

.ps-check { width: 14px; font-size: 11px; color: #1a56db; flex-shrink: 0; }
</style>
