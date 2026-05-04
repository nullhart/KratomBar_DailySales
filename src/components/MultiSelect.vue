<template>
  <div class="ms-root" ref="root">
    <div
      class="ms-control"
      :class="{ 'ms-open': open }"
      @click="toggleOpen"
    >
      <div class="ms-tags">
        <span
          v-for="item in modelValue"
          :key="item"
          class="ms-tag"
          @click.stop
        >
          {{ item }}
          <button class="ms-tag-remove" @click.stop="remove(item)">×</button>
        </span>
        <input
          ref="searchInput"
          v-model="query"
          class="ms-search"
          :placeholder="modelValue.length === 0 ? '— Select Products —' : ''"
          @focus="open = true"
          @keydown.escape="open = false"
          @keydown.backspace="onBackspace"
        />
      </div>
      <span class="ms-arrow" :class="{ rotated: open }">▾</span>
    </div>

    <Teleport to="body">
      <div
        v-if="open"
        class="ms-dropdown"
        :style="dropdownStyle"
        @mousedown.prevent
      >
        <div v-if="filtered.length === 0" class="ms-empty">No products found</div>
        <div
          v-for="product in filtered"
          :key="product.id"
          class="ms-option"
          :class="{ selected: isSelected(product.name) }"
          @click="toggle(product.name)"
        >
          <span class="ms-check">{{ isSelected(product.name) ? '✓' : '' }}</span>
          {{ product.name }}
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { products } from '../data/products.js'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const query = ref('')
const root = ref(null)
const searchInput = ref(null)
const dropdownStyle = ref({})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? products.filter(p => p.name.toLowerCase().includes(q)) : products
})

function isSelected(name) {
  return props.modelValue.includes(name)
}

function toggle(name) {
  const next = isSelected(name)
    ? props.modelValue.filter(v => v !== name)
    : [...props.modelValue, name]
  emit('update:modelValue', next)
  query.value = ''
}

function remove(name) {
  emit('update:modelValue', props.modelValue.filter(v => v !== name))
}

function onBackspace() {
  if (query.value === '' && props.modelValue.length > 0) {
    emit('update:modelValue', props.modelValue.slice(0, -1))
  }
}

function toggleOpen() {
  open.value = !open.value
  if (open.value) {
    nextTick(() => searchInput.value?.focus())
  }
}

function positionDropdown() {
  if (!root.value) return
  const rect = root.value.getBoundingClientRect()
  dropdownStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 2}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    zIndex: 9999,
  }
}

watch(open, val => {
  if (val) positionDropdown()
})

function onClickOutside(e) {
  if (root.value && !root.value.contains(e.target)) {
    open.value = false
    query.value = ''
  }
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style scoped>
.ms-root {
  position: relative;
  width: 100%;
}

.ms-control {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 30px;
  border: 1px solid #ccc;
  border-radius: 3px;
  padding: 2px 6px 2px 4px;
  background: #fff;
  cursor: text;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.ms-control:hover { border-color: #888; }
.ms-control.ms-open { border-color: #1a56db; box-shadow: 0 0 0 2px rgba(26,86,219,0.15); }

.ms-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.ms-tag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: #dbeafe;
  color: #1e40af;
  border-radius: 3px;
  padding: 1px 5px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.ms-tag-remove {
  background: none;
  border: none;
  color: #1e40af;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
  padding: 0;
  opacity: 0.6;
  transition: opacity 0.1s;
}

.ms-tag-remove:hover { opacity: 1; }

.ms-search {
  border: none;
  outline: none;
  background: transparent;
  font-size: 12px;
  min-width: 60px;
  flex: 1;
  padding: 1px 0;
}

.ms-arrow {
  font-size: 11px;
  color: #888;
  transition: transform 0.15s;
  flex-shrink: 0;
}

.ms-arrow.rotated { transform: rotate(180deg); }

/* Dropdown — rendered in <body> via Teleport */
.ms-dropdown {
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
  max-height: 220px;
  overflow-y: auto;
}

.ms-option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.1s;
}

.ms-option:hover { background: #eff6ff; }
.ms-option.selected { background: #dbeafe; font-weight: 600; color: #1e40af; }

.ms-check {
  width: 14px;
  font-size: 11px;
  color: #1a56db;
  flex-shrink: 0;
}

.ms-empty {
  padding: 10px;
  font-size: 12px;
  color: #999;
  text-align: center;
}
</style>
