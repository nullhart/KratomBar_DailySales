<template>
  <div class="app">

    <!-- ── App bar ── -->
    <header class="app-bar">
      <div>
        <p class="app-bar-sub">Daily Sales / Inventory Control</p>
        <h1 class="app-bar-title">{{ todayFormatted }}</h1>
      </div>
      <button class="fab" @click="addRow">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Sale
      </button>
    </header>

    <!-- ── Nav tabs ── -->
    <nav class="nav-tabs">
      <RouterLink to="/"        class="nav-tab" active-class="nav-tab--active" exact>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="3" width="20" height="14" rx="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
        Sales
        <span v-if="unpaidRows.length" class="tab-badge">{{ unpaidRows.length }}</span>
      </RouterLink>
      <RouterLink to="/records" class="nav-tab" active-class="nav-tab--active">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        Records
        <span v-if="rows.length" class="tab-badge tab-badge--neutral">{{ rows.length }}</span>
      </RouterLink>
      <RouterLink to="/reports" class="nav-tab" active-class="nav-tab--active">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="20" x2="18" y2="10"/>
          <line x1="12" y1="20" x2="12" y2="4"/>
          <line x1="6"  y1="20" x2="6"  y2="14"/>
        </svg>
        Reports
      </RouterLink>
      <RouterLink to="/database" class="nav-tab" active-class="nav-tab--active">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        </svg>
        Database
      </RouterLink>
    </nav>

    <!-- ── Page content ── -->
    <div v-if="!ready" class="db-loading">Loading…</div>
    <RouterView v-else />

  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useSalesStore } from './stores/sales.js'

const todayFormatted = new Date().toLocaleDateString('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
})

const { rows, ready, unpaidRows, addRow } = useSalesStore()
</script>
