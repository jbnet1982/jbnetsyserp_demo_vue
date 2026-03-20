<template>
  <div class="container-fluid p-4" style="min-height: 100vh; background: #f0f2f5;">

    <!-- CABECERA -->
    <div class="row mb-5 mt-4">
      <div class="col-12 text-center">
        <h2 class="text-uppercase fw-bold text-dark ls-1">Panel de Control ERP</h2>
        <p class="text-secondary mb-0">Bienvenido al sistema de gestión JBNetsys</p>
      </div>
    </div>

    <!-- GRID DE TARJETAS -->
    <div class="row g-4">
      <div
        v-for="mod in modules"
        :key="mod.title"
        class="col-12 col-md-6 col-lg-4 col-xl-3"
      >
        <RouterLink
          :to="mod.link"
          class="text-decoration-none"
        >
          <div
            class="card h-100 border-0 shadow-sm module-card text-white position-relative overflow-hidden"
            :class="mod.color"
          >
            <!-- Icono decorativo de fondo -->
            <span class="bg-icon-decor" style="font-size: 5rem;">{{ mod.emoji }}</span>

            <!-- Cuerpo de la tarjeta -->
            <div class="card-body p-4 d-flex flex-column justify-content-between position-relative z-1">
              <!-- Sección Superior -->
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h5 class="fw-bold mb-0 text-uppercase">{{ mod.title }}</h5>
                  <span class="small opacity-75 d-block mt-1">{{ mod.desc }}</span>
                </div>
                <span style="font-size: 1.8rem; line-height: 1;">{{ mod.emoji }}</span>
              </div>

              <!-- Sección Inferior -->
              <div class="mt-4 pt-3 border-top border-white border-opacity-25">
                <div class="d-flex justify-content-between align-items-center click-area">
                  <span class="small fw-semibold text-uppercase">Acceder</span>
                  <span class="fs-4 lh-1 pb-1">&rarr;</span>
                </div>
              </div>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- Footer -->
    <div class="row mt-5">
      <div class="col-12 text-center text-muted small">
        <p class="mb-0">JBNetsys ERP Demo &copy; {{ new Date().getFullYear() }} &mdash; Sistema de Gestión Empresarial</p>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'

const modules = [
  { title: 'Contabilidad',     emoji: '📊', color: 'grad-purple', desc: 'Balances generales',   link: '/contabilidad' },
  { title: 'Facturación',      emoji: '🧾', color: 'grad-blue',   desc: 'Gestión fiscal',        link: '/facturacion' },
  { title: 'Inventarios',      emoji: '📦', color: 'grad-orange', desc: 'Control de stock',      link: '/inventarios' },
  { title: 'Puntos de Venta',  emoji: '🛒', color: 'grad-green',  desc: 'Cajas diarias',         link: '/pos' },
  { title: 'Bancos',           emoji: '🏦', color: 'grad-cyan',   desc: 'Conciliación',          link: '/bancos' },
  { title: 'Ctas por Cobrar',  emoji: '💰', color: 'grad-info',   desc: 'Cartera clientes',      link: '/cxc' },
  { title: 'Ctas por Pagar',   emoji: '💳', color: 'grad-red',    desc: 'Proveedores',           link: '/cxp' },
  { title: 'Activos Fijos',    emoji: '🏗️', color: 'grad-indigo', desc: 'Depreciaciones',        link: '/activos' },
  { title: 'Compras',          emoji: '📋', color: 'grad-teal',   desc: 'Adquisiciones',         link: '/compras' },
  { title: 'Nómina',           emoji: '👥', color: 'grad-pink',   desc: 'Recursos Humanos',      link: '/nomina' },
]
</script>
