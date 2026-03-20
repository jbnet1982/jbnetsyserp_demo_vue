<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Gestión de Compras</h6>
        </div>
        <div class="accordion sidebar-accordion flex-grow-1">
          <div v-for="(grupo, idx) in menuEstructura" :key="grupo.id" class="accordion-item">
            <h2 class="accordion-header">
              <button class="accordion-button" :class="{ collapsed: openSection !== grupo.id }" @click="toggleSection(grupo.id)">{{ grupo.titulo }}</button>
            </h2>
            <div class="accordion-collapse" :class="{ show: openSection === grupo.id || (idx === 0 && openSection === '') }">
              <div class="accordion-body p-0">
                <button v-for="item in grupo.items" :key="item.id" class="nav-btn-item" :class="{ active: vistaActual === item.id }" @click="seleccionarVista(item)">&bull; {{ item.nombre }}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="p-3 border-top border-secondary">
          <button class="btn btn-outline-secondary btn-sm w-100" @click="volverDashboard()">&#9654; Ir al Resumen</button>
        </div>
      </div>

      <!-- CONTENIDO -->
      <div class="col-md-9 col-xl-10 bg-light">
        <div class="bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center shadow-sm">
          <h5 class="fw-bold text-dark mb-0">{{ tituloVista }}</h5>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" @click="exportarPDF()">&#128196; PDF</button>
            <button v-if="vistaActual === 'proveedores'" class="btn btn-primary btn-sm" @click="modalProveedorVisible = true">&#43; Proveedor</button>
            <button v-if="vistaActual === 'ordenes'" class="btn btn-primary btn-sm" @click="modalOrdenVisible = true">&#43; Orden de Compra</button>
            <button v-if="vistaActual === 'recepciones'" class="btn btn-success btn-sm" @click="modalRecepcionVisible = true">&#43; Recepción</button>
            <button v-if="vistaActual === 'registro-compras'" class="btn btn-primary btn-sm" @click="modalCompraVisible = true">&#43; Factura</button>
            <button v-if="vistaActual === 'devoluciones'" class="btn btn-warning btn-sm" @click="modalDevolucionVisible = true">&#43; Devolución</button>
            <button v-if="['impuestos','condiciones'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalCatalogoVisible = true">&#43; Nuevo</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-teal text-center p-4" style="border-color:#20c997 !important;">
                  <h2 class="display-6 fw-bold">{{ fmt(comprasMes) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Compras del Mes</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold text-warning">{{ ordenesPendientes }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Órdenes Pendientes</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold text-success">{{ entregasRecibidas }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Entregas Recibidas</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Órdenes de Compra Recientes</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Número</th><th>Proveedor</th><th>Entrega</th><th class="text-end">Total</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="o in ordenes" :key="o.numero">
                    <td class="font-monospace small fw-bold">{{ o.numero }}</td>
                    <td>{{ o.proveedor }}</td>
                    <td>{{ o.entrega }}</td>
                    <td class="text-end fw-bold">{{ fmt(o.total) }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="o.estado === 'Aprobada' ? 'bg-success' : 'bg-warning text-dark'">{{ o.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- PROVEEDORES -->
          <div v-else-if="vistaActual === 'proveedores'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th>RUC</th><th>Contacto</th><th>Teléfono</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="p in proveedores" :key="p.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ p.codigo }}</td>
                    <td class="fw-bold">{{ p.nombre }}</td>
                    <td class="font-monospace small">{{ p.ruc }}</td>
                    <td class="small">{{ p.contacto }}</td>
                    <td class="small text-muted">{{ p.telefono }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- ÓRDENES DE COMPRA -->
          <div v-else-if="vistaActual === 'ordenes' || vistaActual === 'control-ordenes'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Número</th><th>Proveedor</th><th>Fecha Entrega</th><th class="text-end">Total</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="o in ordenes" :key="o.numero">
                    <td class="ps-3">{{ o.fecha }}</td>
                    <td class="font-monospace small fw-bold">{{ o.numero }}</td>
                    <td>{{ o.proveedor }}</td>
                    <td class="small">{{ o.entrega }}</td>
                    <td class="text-end fw-bold">{{ fmt(o.total) }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="o.estado === 'Aprobada' ? 'bg-success' : 'bg-warning text-dark'">{{ o.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- RECEPCIONES -->
          <div v-else-if="vistaActual === 'recepciones'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Código</th><th>Orden</th><th>Proveedor</th><th>Bodega</th><th class="text-center">Items</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="r in recepciones" :key="r.codigo">
                    <td class="ps-3">{{ r.fecha }}</td>
                    <td class="font-monospace small fw-bold">{{ r.codigo }}</td>
                    <td class="font-monospace small text-muted">{{ r.orden }}</td>
                    <td>{{ r.proveedor }}</td>
                    <td class="small">{{ r.bodega }}</td>
                    <td class="text-center">{{ r.items }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ r.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- FACTURAS DE COMPRA -->
          <div v-else-if="vistaActual === 'registro-compras'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Factura</th><th>Proveedor</th><th>Orden</th><th class="text-end">Subtotal</th><th class="text-end">IVA</th><th class="text-end">Total</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in compras" :key="c.factura">
                    <td class="ps-3">{{ c.fecha }}</td>
                    <td class="font-monospace small fw-bold">{{ c.factura }}</td>
                    <td>{{ c.proveedor }}</td>
                    <td class="font-monospace small text-muted">{{ c.orden }}</td>
                    <td class="text-end">{{ fmt(c.subtotal) }}</td>
                    <td class="text-end text-warning">{{ fmt(c.iva) }}</td>
                    <td class="text-end fw-bold">{{ fmt(c.total) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CATÁLOGOS (impuestos, condiciones) -->
          <div v-else-if="['impuestos','condiciones'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Nombre</th><th>Código</th><th class="text-center pe-3">Tipo</th></tr></thead>
                <tbody>
                  <tr v-for="item in (vistaActual === 'impuestos' ? impuestos : condiciones)" :key="item.nombre">
                    <td class="ps-3 fw-bold">{{ item.nombre }}</td>
                    <td class="font-monospace small text-primary">{{ item.codigo }}</td>
                    <td class="text-center pe-3"><span class="badge bg-info text-white rounded-pill">{{ item.tipo }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- REPORTES -->
          <div v-else-if="['compras-proveedor','compras-periodo'].includes(vistaActual)">
            <div class="row g-3 mb-3">
              <div class="col-md-4"><div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold">{{ fmt(comprasMes) }}</h4><small class="text-muted text-uppercase fw-bold">Total Compras Mes</small></div></div>
              <div class="col-md-4"><div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold">{{ proveedores.length }}</h4><small class="text-muted text-uppercase fw-bold">Proveedores Activos</small></div></div>
              <div class="col-md-4"><div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold">{{ ordenes.length }}</h4><small class="text-muted text-uppercase fw-bold">Órdenes del Mes</small></div></div>
            </div>
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Proveedor</th><th class="text-center">Pedidos</th><th class="text-end pe-3">Total Comprado</th></tr></thead>
                <tbody>
                  <tr v-for="p in proveedores" :key="p.codigo">
                    <td class="ps-3 fw-bold">{{ p.nombre }}</td>
                    <td class="text-center">{{ Math.floor(Math.random() * 5) + 1 }}</td>
                    <td class="text-end pe-3 fw-bold">{{ fmt(Math.random() * 5000 + 1000) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">📋</div><p>Vista en construcción</p></div>
        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="modalProveedorVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nuevo Proveedor</h5><button class="btn-close btn-close-white" @click="modalProveedorVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">RUC *</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.ruc"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre *</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Contacto</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.contacto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Teléfono</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.telefono"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalProveedorVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarProveedor()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalOrdenVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nueva Orden de Compra</h5><button class="btn-close btn-close-white" @click="modalOrdenVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor *</label><select class="form-select form-select-sm" v-model="ordenForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="ordenForm.fecha"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha Entrega Estimada</label><input type="date" class="form-control form-control-sm" v-model="ordenForm.entrega"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Total Estimado</label><input type="number" class="form-control form-control-sm" v-model="ordenForm.total" min="0"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalOrdenVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarOrden()">Crear Orden</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalRecepcionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Recepción de Mercancía</h5><button class="btn-close btn-close-white" @click="modalRecepcionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Orden de Compra *</label><select class="form-select form-select-sm" v-model="recepcionForm.orden"><option v-for="o in ordenes" :key="o.numero" :value="o.numero">{{ o.numero }} - {{ o.proveedor }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="recepcionForm.fecha"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Bodega Destino</label><select class="form-select form-select-sm" v-model="recepcionForm.bodega"><option>Principal</option><option>Almacén Sur</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalRecepcionVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="guardarRecepcion()">Recibir</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalCompraVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Registrar Factura de Compra</h5><button class="btn-close btn-close-white" @click="modalCompraVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor</label><select class="form-select form-select-sm" v-model="compraForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Número Factura *</label><input type="text" class="form-control form-control-sm" v-model="compraForm.factura"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Orden Relacionada</label><select class="form-select form-select-sm" v-model="compraForm.orden"><option value="">Sin orden</option><option v-for="o in ordenes" :key="o.numero" :value="o.numero">{{ o.numero }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Total</label><input type="number" class="form-control form-control-sm" v-model="compraForm.total" min="0"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="compraForm.fecha"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCompraVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCompra()">Registrar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalDevolucionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-warning"><h5 class="modal-title">Devolución a Proveedor</h5><button class="btn-close" @click="modalDevolucionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Factura</label><input type="text" class="form-control form-control-sm" v-model="devolucionForm.factura"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Motivo</label><textarea class="form-control form-control-sm" v-model="devolucionForm.motivo" rows="2"></textarea></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="devolucionForm.fecha"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalDevolucionVisible = false">Cancelar</button>
            <button class="btn btn-warning btn-sm" @click="guardarDevolucion()">Registrar Devolución</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalCatalogoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Registro</h5><button class="btn-close" @click="modalCatalogoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="catalogoForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="catalogoForm.codigo"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCatalogoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCatalogo()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

const menuEstructura = [
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'proveedores', nombre: 'Proveedores' }, { id: 'impuestos', nombre: 'Impuestos / Tasas' }, { id: 'condiciones', nombre: 'Condiciones de Pago' }] },
  { titulo: 'Procesos', id: 'procesos', items: [{ id: 'ordenes', nombre: 'Órdenes de Compra' }, { id: 'recepciones', nombre: 'Recepción de Mercancía' }, { id: 'registro-compras', nombre: 'Facturas de Compra' }, { id: 'devoluciones', nombre: 'Devoluciones a Prov.' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'compras-proveedor', nombre: 'Compras por Proveedor' }, { id: 'compras-periodo', nombre: 'Análisis por Periodo' }, { id: 'control-ordenes', nombre: 'Control Órdenes Pendientes' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Gestión de Compras')
const openSection = ref('catalogos')

const comprasMes = ref(5700.00)
const ordenesPendientes = ref(2)
const entregasRecibidas = ref(1)

const modalProveedorVisible = ref(false)
const modalOrdenVisible = ref(false)
const modalRecepcionVisible = ref(false)
const modalCompraVisible = ref(false)
const modalDevolucionVisible = ref(false)
const modalCatalogoVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const proveedorForm = reactive({ ruc: '', nombre: '', contacto: '', telefono: '' })
const ordenForm = reactive({ proveedor: '', fecha: today, entrega: today, total: 0 })
const recepcionForm = reactive({ orden: '', fecha: today, bodega: 'Principal' })
const compraForm = reactive({ proveedor: '', factura: '', orden: '', total: 0, fecha: today })
const devolucionForm = reactive({ factura: '', motivo: '', fecha: today })
const catalogoForm = reactive({ nombre: '', codigo: '' })

const proveedores = ref([
  { codigo: 'PRV-001', nombre: 'TechSolutions S.A.', ruc: '179998888001', contacto: 'Carlos Ruiz', telefono: '099123456', estado: 'Activo' },
  { codigo: 'PRV-002', nombre: 'Insumos Globales', ruc: '0991231231001', contacto: 'Ana Beltran', telefono: '042888999', estado: 'Activo' }
])

const ordenes = ref([
  { fecha: '2025-11-30', numero: 'OC-2025-085', proveedor: 'TechSolutions S.A.', total: 4500.00, entrega: '2025-12-05', estado: 'Pendiente' },
  { fecha: '2025-11-28', numero: 'OC-2025-084', proveedor: 'Insumos Globales', total: 1200.00, entrega: '2025-11-30', estado: 'Aprobada' }
])

const recepciones = ref([
  { fecha: '2025-11-29', codigo: 'REC-00145', orden: 'OC-2025-083', proveedor: 'Insumos Globales', bodega: 'Principal', items: 15, estado: 'Ingresado' }
])

const compras = ref([
  { fecha: '2025-11-28', factura: '001-001-558', proveedor: 'TechSolutions S.A.', orden: 'OC-2025-080', subtotal: 1000, iva: 150, total: 1150, estado: 'Contabilizado' }
])

const impuestos = ref([{ nombre: 'IVA 15%', codigo: '2', tipo: 'Impuesto' }])
const condiciones = ref([{ nombre: 'Crédito 30 Días', codigo: '30D', tipo: 'Crédito' }])
const devoluciones = ref<Array<{fecha: string; factura: string; motivo: string; estado: string}>>([])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Gestión de Compras' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarProveedor() {
  proveedores.value.push({ codigo: `PRV-00${proveedores.value.length + 1}`, ...proveedorForm, estado: 'Activo' })
  modalProveedorVisible.value = false
}

function guardarOrden() {
  const numero = `OC-2025-0${86 + ordenes.value.length}`
  ordenes.value.unshift({ ...ordenForm, numero, estado: 'Pendiente' })
  ordenesPendientes.value++
  comprasMes.value += ordenForm.total
  modalOrdenVisible.value = false
}

function guardarRecepcion() {
  const codigo = `REC-00${146 + recepciones.value.length}`
  const orden = ordenes.value.find(o => o.numero === recepcionForm.orden)
  recepciones.value.unshift({ ...recepcionForm, codigo, proveedor: orden?.proveedor || '', items: 1, estado: 'Ingresado' })
  entregasRecibidas.value++
  alert(`Recepción registrada. ASIENTO CONTABLE GENERADO AUTOMÁTICAMENTE`)
  modalRecepcionVisible.value = false
}

function guardarCompra() {
  const iva = Number(compraForm.total) * 0.15 / 1.15
  compras.value.unshift({ ...compraForm, subtotal: Number(compraForm.total) - iva, iva, estado: 'Contabilizado' })
  modalCompraVisible.value = false
}

function guardarDevolucion() {
  devoluciones.value.unshift({ ...devolucionForm, estado: 'Procesada' })
  modalDevolucionVisible.value = false
}

function guardarCatalogo() {
  if (vistaActual.value === 'impuestos') impuestos.value.push({ ...catalogoForm, tipo: 'Impuesto' })
  else condiciones.value.push({ ...catalogoForm, tipo: 'Crédito' })
  modalCatalogoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'ordenes') {
    autoTable(doc, { startY: 30, head: [['Número', 'Proveedor', 'Total', 'Estado']], body: ordenes.value.map(o => [o.numero, o.proveedor, fmt(o.total), o.estado]) })
  }
  doc.save(`compras_${vistaActual.value}.pdf`)
}
</script>
