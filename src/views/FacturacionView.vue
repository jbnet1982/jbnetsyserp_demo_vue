<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">

      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Facturación</h6>
        </div>
        <div class="accordion sidebar-accordion flex-grow-1">
          <div v-for="(grupo, idx) in menuEstructura" :key="grupo.id" class="accordion-item">
            <h2 class="accordion-header">
              <button class="accordion-button" :class="{ collapsed: openSection !== grupo.id }"
                @click="toggleSection(grupo.id)">{{ grupo.titulo }}</button>
            </h2>
            <div class="accordion-collapse" :class="{ show: openSection === grupo.id || (idx === 0 && openSection === '') }">
              <div class="accordion-body p-0">
                <button v-for="item in grupo.items" :key="item.id" class="nav-btn-item"
                  :class="{ active: vistaActual === item.id }" @click="seleccionarVista(item)">
                  &bull; {{ item.nombre }}
                </button>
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
            <button v-if="vistaActual === 'clientes'" class="btn btn-primary btn-sm" @click="modalClienteVisible = true">&#43; Cliente</button>
            <button v-if="vistaActual === 'facturas'" class="btn btn-primary btn-sm" @click="modalFacturaVisible = true">&#43; Factura</button>
            <button v-if="vistaActual === 'pagos'" class="btn btn-primary btn-sm" @click="modalPagoVisible = true">&#43; Pago</button>
            <button v-if="['cotizaciones','ordenes','notas-credito','notas-debito','recibos'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalGenericoVisible = true">&#43; Nuevo</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(ventasMes) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Ventas del Mes</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(cuentasPorCobrar) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Cuentas por Cobrar</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-danger text-center p-4">
                  <h2 class="display-6 fw-bold">{{ facturasPendientes }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Facturas Pendientes</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Últimas Facturas</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Número</th><th>Cliente</th><th class="text-end">Total</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="f in facturas" :key="f.numero">
                    <td class="font-monospace small">{{ f.numero }}</td>
                    <td>{{ f.cliente }}</td>
                    <td class="text-end fw-bold">{{ fmt(f.total) }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="f.estado === 'Cobrada' ? 'bg-success' : 'bg-warning text-dark'">{{ f.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CLIENTES -->
          <div v-else-if="vistaActual === 'clientes'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th><th>Nombre</th><th>RUC / CI</th><th>Teléfono</th><th>Dirección</th><th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in clientes" :key="c.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ c.codigo }}</td>
                    <td class="fw-bold">{{ c.nombre }}</td>
                    <td class="font-monospace small">{{ c.ruc }}</td>
                    <td class="small">{{ c.telefono }}</td>
                    <td class="small text-muted">{{ c.direccion }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="c.estado === 'Activo' ? 'bg-success' : 'bg-secondary'">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CONDICIONES -->
          <div v-else-if="vistaActual === 'condiciones'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th class="text-center pe-3">Días</th></tr></thead>
                <tbody>
                  <tr v-for="c in condiciones" :key="c.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ c.codigo }}</td>
                    <td>{{ c.nombre }}</td>
                    <td class="text-center pe-3"><span class="badge bg-info text-white rounded-pill">{{ c.dias }} días</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- PRECIOS -->
          <div v-else-if="vistaActual === 'precios'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Nombre</th><th>Margen</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="p in listasPrecios" :key="p.nombre">
                    <td class="ps-3 fw-bold">{{ p.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.margen }}</span></td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- IMPUESTOS -->
          <div v-else-if="vistaActual === 'impuestos'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Nombre</th><th class="text-center">%</th><th class="text-center pe-3">Tipo</th></tr></thead>
                <tbody>
                  <tr v-for="i in impuestos" :key="i.nombre">
                    <td class="ps-3 fw-bold">{{ i.nombre }}</td>
                    <td class="text-center"><span class="badge bg-warning text-dark rounded-pill">{{ i.porcentaje }}%</span></td>
                    <td class="text-center pe-3"><span class="badge bg-info text-white rounded-pill">{{ i.tipo }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- FACTURAS -->
          <div v-else-if="vistaActual === 'facturas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Número</th><th>Fecha</th><th>Cliente</th><th class="text-end">Subtotal</th><th class="text-end">IVA</th><th class="text-end">Total</th><th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="f in facturas" :key="f.numero">
                    <td class="ps-3 font-monospace small fw-bold">{{ f.numero }}</td>
                    <td class="small">{{ f.fecha }}</td>
                    <td>{{ f.cliente }}</td>
                    <td class="text-end">{{ fmt(f.subtotal) }}</td>
                    <td class="text-end text-warning">{{ fmt(f.impuesto) }}</td>
                    <td class="text-end fw-bold">{{ fmt(f.total) }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="f.estado === 'Cobrada' ? 'bg-success' : 'bg-warning text-dark'">{{ f.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- COTIZACIONES -->
          <div v-else-if="vistaActual === 'cotizaciones'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Número</th><th>Fecha</th><th>Cliente</th><th class="text-end">Total</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in cotizaciones" :key="c.numero">
                    <td class="ps-3 font-monospace small fw-bold">{{ c.numero }}</td>
                    <td>{{ c.fecha }}</td>
                    <td>{{ c.cliente }}</td>
                    <td class="text-end fw-bold">{{ fmt(c.total) }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="c.estado === 'Aprobada' ? 'bg-success' : 'bg-info text-white'">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- PAGOS -->
          <div v-else-if="vistaActual === 'pagos'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Recibo</th><th>Fecha</th><th>Cliente</th><th>Método</th><th class="text-end">Monto</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="p in pagos" :key="p.recibo">
                    <td class="ps-3 font-monospace small fw-bold">{{ p.recibo }}</td>
                    <td>{{ p.fecha }}</td>
                    <td>{{ p.cliente }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.metodo }}</span></td>
                    <td class="text-end fw-bold text-success">{{ fmt(p.monto) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5">
            <div style="font-size:3rem;opacity:0.2;">🧾</div>
            <p>Vista en construcción</p>
          </div>

        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="modalClienteVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nuevo Cliente</h5><button class="btn-close btn-close-white" @click="modalClienteVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">RUC / Cédula</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.ruc"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Teléfono</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.telefono"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Dirección</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.direccion"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Condición de Pago</label><select class="form-select form-select-sm" v-model="clienteForm.condicion"><option>Contado</option><option>Crédito 30 Días</option><option>Crédito 60 Días</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalClienteVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCliente()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalFacturaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nueva Factura</h5><button class="btn-close btn-close-white" @click="modalFacturaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Cliente</label><select class="form-select form-select-sm" v-model="facturaForm.cliente"><option v-for="c in clientes" :key="c.codigo" :value="c.nombre">{{ c.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="facturaForm.fecha"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Subtotal</label><input type="number" class="form-control form-control-sm" v-model="facturaForm.subtotal" min="0"></div>
              <div class="col"><label class="form-label small fw-bold">IVA 15%</label><input type="number" class="form-control form-control-sm" :value="(facturaForm.subtotal * 0.15).toFixed(2)" readonly></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalFacturaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarFactura()">Emitir Factura</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalPagoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Registrar Pago</h5><button class="btn-close btn-close-white" @click="modalPagoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Cliente</label><select class="form-select form-select-sm" v-model="pagoForm.cliente"><option v-for="c in clientes" :key="c.codigo" :value="c.nombre">{{ c.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="pagoForm.fecha"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="pagoForm.monto" min="0"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Método</label><select class="form-select form-select-sm" v-model="pagoForm.metodo"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Cheque</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalPagoVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="guardarPago()">Registrar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalGenericoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Registro</h5><button class="btn-close" @click="modalGenericoVisible = false"></button></div>
          <div class="modal-body"><p class="text-muted">Funcionalidad en desarrollo para: <strong>{{ tituloVista }}</strong></p></div>
          <div class="modal-footer"><button class="btn btn-secondary btn-sm" @click="modalGenericoVisible = false">Cerrar</button></div>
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
  {
    titulo: 'Catálogos', id: 'catalogos',
    items: [
      { id: 'clientes', nombre: 'Clientes' },
      { id: 'condiciones', nombre: 'Condiciones de Pago' },
      { id: 'precios', nombre: 'Listas de Precios' },
      { id: 'impuestos', nombre: 'Impuestos' }
    ]
  },
  {
    titulo: 'Operaciones', id: 'operaciones',
    items: [
      { id: 'cotizaciones', nombre: 'Cotizaciones' },
      { id: 'ordenes', nombre: 'Órdenes de Venta' },
      { id: 'facturas', nombre: 'Facturas de Venta' },
      { id: 'notas-credito', nombre: 'Notas de Crédito' },
      { id: 'notas-debito', nombre: 'Notas de Débito' },
      { id: 'recibos', nombre: 'Recibos de Ingreso' },
      { id: 'pagos', nombre: 'Pagos Recibidos' }
    ]
  },
  {
    titulo: 'Reportes', id: 'reportes',
    items: [
      { id: 'ventas-cliente', nombre: 'Ventas por Cliente' },
      { id: 'ventas-producto', nombre: 'Ventas por Producto' },
      { id: 'ventas-periodo', nombre: 'Ventas por Periodo' },
      { id: 'pendientes', nombre: 'Facturas Pendientes' },
      { id: 'estado-cuenta', nombre: 'Estado de Cuenta Clientes' }
    ]
  }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Resumen Comercial')
const openSection = ref('catalogos')

const ventasMes = ref(45200.00)
const cuentasPorCobrar = ref(12500.50)
const facturasPendientes = ref(18)

const modalClienteVisible = ref(false)
const modalFacturaVisible = ref(false)
const modalPagoVisible = ref(false)
const modalGenericoVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const clienteForm = reactive({ nombre: '', ruc: '', telefono: '', direccion: '', condicion: 'Contado' })
const facturaForm = reactive({ cliente: '', fecha: today, subtotal: 0 })
const pagoForm = reactive({ cliente: '', fecha: today, monto: 0, metodo: 'Transferencia' })

const clientes = ref([
  { codigo: 'CL-001', nombre: 'Juan Pérez', ruc: '0912345678001', telefono: '099123456', direccion: 'Centro, Calle 9', estado: 'Activo' },
  { codigo: 'CL-002', nombre: 'Corporación Favorita', ruc: '1790016919001', telefono: '022345678', direccion: 'Quito', estado: 'Activo' },
  { codigo: 'CL-003', nombre: 'Maria Gonzales', ruc: '0998877665', telefono: '042888999', direccion: 'Alborada', estado: 'Inactivo' }
])

const condiciones = ref([
  { codigo: '01', nombre: 'Contado', dias: 0 },
  { codigo: '02', nombre: 'Crédito 30 Días', dias: 30 },
  { codigo: '03', nombre: 'Crédito 60 Días', dias: 60 }
])

const listasPrecios = ref([
  { nombre: 'PVP General', margen: '30%', estado: 'Activo' },
  { nombre: 'Distribuidor', margen: '15%', estado: 'Activo' },
  { nombre: 'Mayorista', margen: '10%', estado: 'Activo' }
])

const impuestos = ref([
  { nombre: 'IVA 15%', porcentaje: 15, tipo: 'Ventas' },
  { nombre: 'IVA 0%', porcentaje: 0, tipo: 'Ventas' }
])

const facturas = ref([
  { fecha: '2025-11-28', numero: 'FAC-001-001-000540', cliente: 'Corporación Favorita', subtotal: 1000.00, impuesto: 150.00, total: 1150.00, estado: 'Cobrada', saldo: 0 },
  { fecha: '2025-11-29', numero: 'FAC-001-001-000541', cliente: 'Juan Pérez', subtotal: 500.00, impuesto: 75.00, total: 575.00, estado: 'Pendiente', saldo: 575.00 }
])

const cotizaciones = ref([
  { fecha: '2025-11-30', numero: 'COT-0092', cliente: 'Nuevo Cliente SA', total: 2500.00, estado: 'Aprobada' },
  { fecha: '2025-11-29', numero: 'COT-0091', cliente: 'Maria Gonzales', total: 120.00, estado: 'Enviada' }
])

const pagos = ref([
  { fecha: '2025-11-28', recibo: 'REC-1001', cliente: 'Corporación Favorita', metodo: 'Transferencia', monto: 1150.00, estado: 'Conciliado' }
])

function seleccionarVista(item: { id: string; nombre: string }) {
  vistaActual.value = item.id
  tituloVista.value = item.nombre
}

function volverDashboard() {
  vistaActual.value = 'dashboard'
  tituloVista.value = 'Resumen Comercial'
}

function toggleSection(id: string) {
  openSection.value = openSection.value === id ? '' : id
}

function guardarCliente() {
  const codigo = `CL-00${clientes.value.length + 1}`
  clientes.value.push({ codigo, ...clienteForm, estado: 'Activo' })
  modalClienteVisible.value = false
}

function guardarFactura() {
  const iva = facturaForm.subtotal * 0.15
  facturas.value.unshift({ fecha: facturaForm.fecha, numero: `FAC-001-001-0005${facturas.value.length + 40}`, cliente: facturaForm.cliente, subtotal: facturaForm.subtotal, impuesto: iva, total: facturaForm.subtotal + iva, estado: 'Pendiente', saldo: facturaForm.subtotal + iva })
  ventasMes.value += facturaForm.subtotal + iva
  modalFacturaVisible.value = false
}

function guardarPago() {
  pagos.value.unshift({ fecha: pagoForm.fecha, recibo: `REC-${1000 + pagos.value.length + 1}`, cliente: pagoForm.cliente, metodo: pagoForm.metodo, monto: pagoForm.monto, estado: 'Conciliado' })
  modalPagoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'facturas') {
    autoTable(doc, { startY: 30, head: [['Número', 'Cliente', 'Total', 'Estado']], body: facturas.value.map(f => [f.numero, f.cliente, fmt(f.total), f.estado]) })
  } else if (vistaActual.value === 'clientes') {
    autoTable(doc, { startY: 30, head: [['Código', 'Nombre', 'RUC', 'Estado']], body: clientes.value.map(c => [c.codigo, c.nombre, c.ruc, c.estado]) })
  }
  doc.save(`fact_${vistaActual.value}.pdf`)
}
</script>
