<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Punto de Venta</h6>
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
            <button v-if="vistaActual === 'apertura'" class="btn btn-success btn-sm" @click="abrirCaja()">&#128274; Abrir Caja</button>
            <button v-if="vistaActual === 'cierre-diario' || vistaActual === 'cierre-turno'" class="btn btn-danger btn-sm" @click="modalCierreVisible = true">&#128275; Ejecutar Cierre</button>
            <button v-if="['ingreso-dinero','egreso-dinero'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalMovimientoVisible = true">&#43; Movimiento</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalVentasHoy) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Ventas de Hoy</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-info text-center p-4">
                  <h2 class="display-6 fw-bold">{{ ticketsEmitidos }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Tickets Emitidos</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(fondoCaja) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Fondo de Caja</small>
                </div>
              </div>
            </div>
            <div class="text-center mb-4">
              <button class="btn btn-success btn-lg px-5" @click="seleccionarVista({ id: 'venta-touch', nombre: 'Terminal Punto de Venta' })">
                🛒 Ir al Terminal POS
              </button>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Últimas Ventas</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Ticket</th><th>Fecha/Hora</th><th>Cajero</th><th class="text-end">Total</th><th>Pago</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="v in historialVentas" :key="v.ticket">
                    <td class="font-monospace small fw-bold">{{ v.ticket }}</td>
                    <td class="small">{{ v.fecha }}</td>
                    <td class="small">{{ v.cajero }}</td>
                    <td class="text-end fw-bold">{{ fmt(v.total) }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ v.pago }}</span></td>
                    <td class="text-center"><span class="badge bg-success rounded-pill">{{ v.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TERMINAL POS -->
          <div v-else-if="vistaActual === 'venta-touch'">
            <div class="row g-3">
              <!-- Productos -->
              <div class="col-md-8">
                <div class="bg-white rounded shadow-sm p-3">
                  <h6 class="fw-bold mb-3">Catálogo de Productos</h6>
                  <div class="row g-2">
                    <div v-for="p in productosPOS" :key="p.id" class="col-6 col-md-4">
                      <div class="card border-0 shadow-sm p-2 text-center click-area" @click="agregarAlCarrito(p)"
                        style="cursor:pointer; transition: all 0.15s;"
                        @mouseenter="($event.currentTarget as HTMLElement).style.transform='scale(1.03)'"
                        @mouseleave="($event.currentTarget as HTMLElement).style.transform='scale(1)'">
                        <div style="font-size:2rem;">🍔</div>
                        <div class="small fw-bold text-truncate">{{ p.nombre }}</div>
                        <div class="text-success fw-bold small">{{ fmt(p.precio) }}</div>
                        <span class="badge bg-secondary rounded-pill mt-1 small">{{ p.cat }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- Carrito -->
              <div class="col-md-4">
                <div class="bg-white rounded shadow-sm p-3 sticky-top" style="top: 80px;">
                  <h6 class="fw-bold mb-3">&#128722; Orden Actual</h6>
                  <div v-if="cart.length === 0" class="text-center text-muted py-3">
                    <div style="font-size:2rem;opacity:0.3;">🛒</div>
                    <small>Carrito vacío</small>
                  </div>
                  <div v-else>
                    <div v-for="(item, i) in cart" :key="i" class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
                      <div>
                        <div class="small fw-bold">{{ item.nombre }}</div>
                        <div class="text-muted" style="font-size:0.75rem;">{{ fmt(item.precio) }} x {{ item.cantidad }}</div>
                      </div>
                      <div class="d-flex align-items-center gap-1">
                        <span class="fw-bold small">{{ fmt(item.precio * item.cantidad) }}</span>
                        <button class="btn btn-sm btn-outline-danger py-0 px-1" style="font-size:0.7rem;" @click="quitarDelCarrito(i)">✕</button>
                      </div>
                    </div>
                    <div class="border-top pt-2 mt-2">
                      <div class="d-flex justify-content-between small"><span>Subtotal:</span><span>{{ fmt(totalCart) }}</span></div>
                      <div class="d-flex justify-content-between small text-muted"><span>IVA 15%:</span><span>{{ fmt(totalCart * 0.15) }}</span></div>
                      <div class="d-flex justify-content-between fw-bold mt-1"><span>TOTAL:</span><span class="text-success">{{ fmt(totalCart * 1.15) }}</span></div>
                    </div>
                    <button class="btn btn-success w-100 mt-3" @click="cobrarVenta()">&#10003; COBRAR {{ fmt(totalCart * 1.15) }}</button>
                    <button class="btn btn-outline-secondary w-100 mt-2 btn-sm" @click="cart = []; totalCart = 0">&#10007; Cancelar</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- HISTORIAL VENTAS -->
          <div v-else-if="['historial-caja','pendientes','devoluciones-rep'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Ticket</th><th>Fecha/Hora</th><th>Cajero</th><th class="text-end">Total</th><th>Forma Pago</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="v in historialVentas" :key="v.ticket">
                    <td class="ps-3 font-monospace small fw-bold">{{ v.ticket }}</td>
                    <td class="small">{{ v.fecha }}</td>
                    <td class="small">{{ v.cajero }}</td>
                    <td class="text-end fw-bold">{{ fmt(v.total) }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ v.pago }}</span></td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ v.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CIERRE / ARQUEO -->
          <div v-else-if="['cierre-diario','cierre-turno','arqueo-ciego','corte-x'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm p-4">
              <h6 class="fw-bold mb-4">&#128275; Cierre de Caja</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="list-group">
                    <div class="list-group-item d-flex justify-content-between"><span>Fondo Inicial:</span><strong>{{ fmt(fondoCaja) }}</strong></div>
                    <div class="list-group-item d-flex justify-content-between"><span>Ventas Efectivo:</span><strong class="text-success">{{ fmt(totalVentasHoy * 0.6) }}</strong></div>
                    <div class="list-group-item d-flex justify-content-between"><span>Ventas Tarjeta:</span><strong class="text-success">{{ fmt(totalVentasHoy * 0.3) }}</strong></div>
                    <div class="list-group-item d-flex justify-content-between"><span>Ventas Transferencia:</span><strong class="text-success">{{ fmt(totalVentasHoy * 0.1) }}</strong></div>
                    <div class="list-group-item d-flex justify-content-between fw-bold border-top"><span>TOTAL VENTAS:</span><strong class="text-success">{{ fmt(totalVentasHoy) }}</strong></div>
                    <div class="list-group-item d-flex justify-content-between fw-bold bg-light"><span>EFECTIVO A ENTREGAR:</span><strong>{{ fmt(fondoCaja + totalVentasHoy * 0.6) }}</strong></div>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Conteo Físico (Billetes y Monedas)</label>
                  <div class="border rounded p-3 bg-light">
                    <div v-for="bill in billetes" :key="bill.valor" class="d-flex align-items-center mb-2 gap-2">
                      <span class="text-muted" style="min-width:50px;">${{ bill.valor }}</span>
                      <input type="number" class="form-control form-control-sm" v-model="bill.cantidad" min="0" @input="calcularArqueo()">
                      <span class="text-muted small" style="min-width:60px;">= {{ fmt(bill.valor * bill.cantidad) }}</span>
                    </div>
                    <div class="border-top pt-2 mt-2 fw-bold d-flex justify-content-between">
                      <span>Total Contado:</span>
                      <span class="text-success">{{ fmt(totalArqueo) }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="mt-3">
                <button class="btn btn-danger px-5" @click="modalCierreVisible = true">&#128275; Confirmar Cierre</button>
              </div>
            </div>
          </div>

          <!-- REPORTES / ANÁLISIS -->
          <div v-else-if="['resumen-ventas','impuestos-report','ranking-prod','ventas-producto','ventas-cajero','hora-pico','margenes'].includes(vistaActual)">
            <div class="row g-3">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold text-success">{{ fmt(totalVentasHoy) }}</h4><small class="text-muted fw-bold text-uppercase">Ventas Hoy</small></div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold text-info">{{ ticketsEmitidos }}</h4><small class="text-muted fw-bold text-uppercase">Tickets</small></div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm text-center p-3"><h4 class="fw-bold">{{ ticketsEmitidos > 0 ? fmt(totalVentasHoy / ticketsEmitidos) : '$0.00' }}</h4><small class="text-muted fw-bold text-uppercase">Ticket Promedio</small></div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm mt-3">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Producto</th><th class="text-center">Unidades</th><th class="text-end pe-3">Ingresos</th></tr></thead>
                <tbody>
                  <tr v-for="p in rankingProductos" :key="p.nombre">
                    <td class="ps-3 fw-bold">{{ p.nombre }}</td>
                    <td class="text-center">{{ p.unidades }}</td>
                    <td class="text-end pe-3 fw-bold text-success">{{ fmt(p.ingresos) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- MESAS -->
          <div v-else-if="vistaActual === 'mesas'">
            <div class="row g-3">
              <div v-for="mesa in mesas" :key="mesa.numero" class="col-6 col-md-3">
                <div class="card border-0 shadow-sm text-center p-3" :class="mesa.estado === 'Libre' ? 'border-success border' : 'border-danger border'">
                  <div style="font-size:2rem;">🪑</div>
                  <div class="fw-bold">Mesa {{ mesa.numero }}</div>
                  <div class="small text-muted">{{ mesa.personas }} pers.</div>
                  <span class="badge rounded-pill mt-1" :class="mesa.estado === 'Libre' ? 'bg-success' : 'bg-danger'">{{ mesa.estado }}</span>
                  <div v-if="mesa.estado === 'Ocupada'" class="small text-danger fw-bold mt-1">{{ fmt(mesa.cuenta) }}</div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">🛒</div><p>Vista en construcción</p></div>
        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="modalCierreVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white"><h5 class="modal-title">Confirmar Cierre de Caja</h5><button class="btn-close btn-close-white" @click="modalCierreVisible = false"></button></div>
          <div class="modal-body">
            <div class="alert alert-warning">Esta acción cerrará el turno actual y registrará los totales.</div>
            <div class="list-group">
              <div class="list-group-item d-flex justify-content-between"><span>Ventas del día:</span><strong>{{ fmt(totalVentasHoy) }}</strong></div>
              <div class="list-group-item d-flex justify-content-between"><span>Tickets emitidos:</span><strong>{{ ticketsEmitidos }}</strong></div>
              <div class="list-group-item d-flex justify-content-between"><span>Efectivo a entregar:</span><strong>{{ fmt(fondoCaja + totalVentasHoy * 0.6) }}</strong></div>
            </div>
            <div class="mt-3"><label class="form-label small fw-bold">Observaciones</label><textarea class="form-control form-control-sm" rows="2" placeholder="Notas del cierre..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCierreVisible = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" @click="ejecutarCierre()">Confirmar Cierre</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalMovimientoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Movimiento de Efectivo</h5><button class="btn-close" @click="modalMovimientoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="movimientoForm.tipo"><option>Ingreso</option><option>Egreso</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="movimientoForm.concepto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="movimientoForm.monto" min="0"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalMovimientoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarMovimiento()">Guardar</button>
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
  { titulo: 'Operación Caja', id: 'operacion', items: [{ id: 'venta-touch', nombre: 'Terminal Punto de Venta' }, { id: 'apertura', nombre: 'Apertura / Reapertura' }, { id: 'historial-caja', nombre: 'Historial Ventas' }, { id: 'mesas', nombre: 'Gestión de Mesas' }, { id: 'pendientes', nombre: 'Ventas Suspendidas' }] },
  { titulo: 'Movimientos Dinero', id: 'movimientos', items: [{ id: 'ingreso-dinero', nombre: 'Ingresos de Efectivo' }, { id: 'egreso-dinero', nombre: 'Gastos Menores / Salidas' }, { id: 'corte-x', nombre: 'Corte Parcial (X)' }, { id: 'adelantos', nombre: 'Adelantos / Propinas' }] },
  { titulo: 'Cierre y Arqueo', id: 'cierre', items: [{ id: 'cierre-diario', nombre: 'Cierre Diario (Z)' }, { id: 'cierre-turno', nombre: 'Cierre por Turno' }, { id: 'arqueo-ciego', nombre: 'Conteo Físico (Ciego)' }] },
  { titulo: 'Reportes', id: 'reportes-gen', items: [{ id: 'resumen-ventas', nombre: 'Ventas Diarias/Mes' }, { id: 'impuestos-report', nombre: 'Reporte Impuestos' }, { id: 'ranking-prod', nombre: 'Ranking Productos' }, { id: 'devoluciones-rep', nombre: 'Devoluciones y Notas' }] },
  { titulo: 'Consultas', id: 'analisis', items: [{ id: 'ventas-producto', nombre: 'Ventas x Producto' }, { id: 'ventas-cajero', nombre: 'Rendimiento Cajero' }, { id: 'hora-pico', nombre: 'Horas de Mayor Venta' }, { id: 'margenes', nombre: 'Márgenes y Utilidad' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Centro de Ventas (POS)')
const openSection = ref('operacion')

const totalVentasHoy = ref(198.50)
const ticketsEmitidos = ref(12)
const fondoCaja = ref(200.00)
const totalArqueo = ref(0)

const modalCierreVisible = ref(false)
const modalMovimientoVisible = ref(false)

const cart = ref<Array<{ id: string; nombre: string; precio: number; cantidad: number }>>([])
const totalCart = ref(0)

const movimientoForm = reactive({ tipo: 'Ingreso', concepto: '', monto: 0 })

const productosPOS = ref([
  { id: 'P001', nombre: 'Coca Cola 1.5L', precio: 1.50, cat: 'Bebidas' },
  { id: 'P002', nombre: 'Pizza Familiar', precio: 12.00, cat: 'Comida' },
  { id: 'P003', nombre: 'Agua Mineral', precio: 0.50, cat: 'Bebidas' },
  { id: 'P004', nombre: 'Combo Hamburguesa', precio: 5.50, cat: 'Comida' },
  { id: 'P005', nombre: 'Cerveza Importada', precio: 3.50, cat: 'Licores' },
  { id: 'P006', nombre: 'Papas Fritas', precio: 2.00, cat: 'Snacks' }
])

const historialVentas = ref([
  { ticket: 'T-00154', fecha: '30/11/2025 10:00', cajero: 'Juan P.', total: 15.50, pago: 'Efectivo', estado: 'Pagado' },
  { ticket: 'T-00153', fecha: '30/11/2025 09:45', cajero: 'Juan P.', total: 4.50, pago: 'Tarjeta', estado: 'Pagado' }
])

const billetes = ref([
  { valor: 100, cantidad: 0 }, { valor: 50, cantidad: 0 }, { valor: 20, cantidad: 0 },
  { valor: 10, cantidad: 0 }, { valor: 5, cantidad: 0 }, { valor: 1, cantidad: 0 },
  { valor: 0.50, cantidad: 0 }, { valor: 0.25, cantidad: 0 }
])

const mesas = ref([
  { numero: 1, estado: 'Ocupada', personas: 4, cuenta: 35.50 },
  { numero: 2, estado: 'Libre', personas: 0, cuenta: 0 },
  { numero: 3, estado: 'Libre', personas: 0, cuenta: 0 },
  { numero: 4, estado: 'Ocupada', personas: 2, cuenta: 18.00 }
])

const rankingProductos = ref([
  { nombre: 'Pizza Familiar', unidades: 8, ingresos: 96.00 },
  { nombre: 'Combo Hamburguesa', unidades: 12, ingresos: 66.00 },
  { nombre: 'Coca Cola 1.5L', unidades: 20, ingresos: 30.00 }
])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Centro de Ventas (POS)' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function agregarAlCarrito(p: { id: string; nombre: string; precio: number; cat: string }) {
  const existing = cart.value.find(c => c.id === p.id)
  if (existing) existing.cantidad++
  else cart.value.push({ id: p.id, nombre: p.nombre, precio: p.precio, cantidad: 1 })
  totalCart.value = cart.value.reduce((sum, item) => sum + item.precio * item.cantidad, 0)
}

function quitarDelCarrito(index: number) {
  cart.value.splice(index, 1)
  totalCart.value = cart.value.reduce((sum, item) => sum + item.precio * item.cantidad, 0)
}

function cobrarVenta() {
  if (cart.value.length === 0) return
  const total = totalCart.value * 1.15
  const ticket = `T-00${155 + historialVentas.value.length}`
  historialVentas.value.unshift({ ticket, fecha: new Date().toLocaleString('es-EC'), cajero: 'Cajero 1', total, pago: 'Efectivo', estado: 'Pagado' })
  totalVentasHoy.value += total
  ticketsEmitidos.value++
  cart.value = []
  totalCart.value = 0
  alert(`¡Venta registrada!\nTicket: ${ticket}\nTotal: ${fmt(total)}`)
}

function abrirCaja() {
  fondoCaja.value = 200
  alert('Caja abierta con fondo inicial de $200.00')
}

function calcularArqueo() {
  totalArqueo.value = billetes.value.reduce((sum, b) => sum + b.valor * b.cantidad, 0)
}

function ejecutarCierre() {
  alert(`Cierre ejecutado.\nVentas: ${fmt(totalVentasHoy.value)}\nTickets: ${ticketsEmitidos.value}`)
  totalVentasHoy.value = 0
  ticketsEmitidos.value = 0
  fondoCaja.value = 0
  modalCierreVisible.value = false
  volverDashboard()
}

function guardarMovimiento() {
  if (movimientoForm.tipo === 'Ingreso') fondoCaja.value += movimientoForm.monto
  else fondoCaja.value -= movimientoForm.monto
  modalMovimientoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte POS: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'historial-caja') {
    autoTable(doc, { startY: 30, head: [['Ticket', 'Fecha', 'Total', 'Estado']], body: historialVentas.value.map(v => [v.ticket, v.fecha, fmt(v.total), v.estado]) })
  }
  doc.save(`pos_${vistaActual.value}.pdf`)
}
</script>
