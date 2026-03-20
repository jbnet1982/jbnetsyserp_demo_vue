import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('../views/DashboardView.vue') },
    { path: '/contabilidad', component: () => import('../views/ContabilidadView.vue') },
    { path: '/facturacion', component: () => import('../views/FacturacionView.vue') },
    { path: '/inventarios', component: () => import('../views/InventarioView.vue') },
    { path: '/cxc', component: () => import('../views/CxcView.vue') },
    { path: '/cxp', component: () => import('../views/CxpView.vue') },
    { path: '/bancos', component: () => import('../views/BancosView.vue') },
    { path: '/activos', component: () => import('../views/ActivosFijosView.vue') },
    { path: '/nomina', component: () => import('../views/NominaView.vue') },
    { path: '/compras', component: () => import('../views/ComprasView.vue') },
    { path: '/pos', component: () => import('../views/PosView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

export default router
