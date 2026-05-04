<template>
  <div>
    <!-- Stats strip -->
    <div class="stats-strip">
      <div class="stat-card">
        <span class="stat-value">{{ unpaidRows.length }}</span>
        <span class="stat-label">Active</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ paidRows.length }}</span>
        <span class="stat-label">Paid</span>
      </div>
      <div class="stat-card accent">
        <span class="stat-value">${{ totalRevenue }}</span>
        <span class="stat-label">Total Revenue</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ totalQty }}</span>
        <span class="stat-label">Items Sold</span>
      </div>
    </div>

    <!-- Active cards -->
    <section class="section">
      <div class="section-header">
        <h2 class="section-title">Active Sales</h2>
        <span class="section-count" v-if="unpaidRows.length">{{ unpaidRows.length }}</span>
      </div>

      <TransitionGroup
        name="card"
        tag="div"
        class="cards-grid"
        appear
      >
        <SaleCard
          v-for="row in unpaidRows"
          :key="row.id"
          :row="row"
          @remove="removeRow(row.id)"
        />
      </TransitionGroup>

      <div v-if="unpaidRows.length === 0" class="empty-state">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
          <rect x="2" y="3" width="20" height="14" rx="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
        <p>No active sales</p>
        <button class="empty-add" @click="addRow">+ Add Sale</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import SaleCard from '../components/SaleCard.vue'
import { useSalesStore } from '../stores/sales.js'

const { unpaidRows, paidRows, totalQty, totalRevenue, addRow, removeRow } = useSalesStore()
</script>
