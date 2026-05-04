import { createRouter, createWebHashHistory } from 'vue-router'
import SalesPage    from './pages/SalesPage.vue'
import RecordsPage  from './pages/RecordsPage.vue'
import ReportsPage  from './pages/ReportsPage.vue'
import DatabasePage from './pages/DatabasePage.vue'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/',         component: SalesPage,    name: 'sales'    },
    { path: '/records',  component: RecordsPage,  name: 'records'  },
    { path: '/reports',  component: ReportsPage,  name: 'reports'  },
    { path: '/database', component: DatabasePage, name: 'database' },
  ],
})
