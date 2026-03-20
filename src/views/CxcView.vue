<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Cuentas por Cobrar</h6>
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
            <button v-if="vistaActual === 'registro-pagos' || vistaActual === 'aplicacion'" class="btn btn-primary btn-sm" @click="liveModalVisible = true">&#43; Registrar Pago</button>
            <button v-if="vistaActual === 'clientes'" class="btn btn-primary btn-sm" @click="modalClienteVisible = true">&#43; Cliente</button>
            <button v-if="vistaActual === 'cobranzas'" class="btn btn-warning btn-sm" @click="modalGestionVisible = true">&#128222; Nueva Gestión</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalCartera) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Total Cartera</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-danger text-center p-4">
                  <h2 class="display-6 fw-bold text-danger">{{ fmt(totalVencido) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Total Vencido</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold text-success">{{ fmt(cobradoMes) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Cobrado este Mes</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Antigüedad de Saldos</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Cliente</th><th>Documento</th><th class="text-center">Mora (días)</th><th class="text-end">Saldo</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="s in saldos" :key="s.doc">
                    <td>{{ s.cliente }}</td>
                    <td class="font-monospace small">{{ s.doc }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="s.mora > 90 ? 'bg-danger' : s.mora > 0 ? 'bg-warning text-dark' : 'bg-success'">{{ s.mora }}</span></td>
                    <td class="text-end fw-bold">{{ fmt(s.saldo) }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="s.estado === 'Judicial' ? 'bg-dark' : s.estado === 'Vencido' ? 'bg-danger' : 'bg-success'">{{ s.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CLIENTES -->
          <div v-else-if="vistaActual === 'clientes'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th>RUC</th><th class="text-end">Límite</th><th class="text-end">Usado</th><th class="text-end">Disponible</th><th>Condición</th></tr></thead>
                <tbody>
                  <tr v-for="c in clientes" :key="c.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ c.codigo }}</td>
                    <td class="fw-bold">{{ c.nombre }}</td>
                    <td class="font-monospace small">{{ c.ruc }}</td>
                    <td class="text-end">{{ fmt(c.limite) }}</td>
                    <td class="text-end text-danger">{{ fmt(c.usado) }}</td>
                    <td class="text-end text-success fw-bold">{{ fmt(c.disponible) }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.condicion }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- ANTIGUEDAD / ESTADOS -->
          <div v-else-if="['antiguedad','estados-cuenta','vencidas','reporte-antiguedad'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Cliente</th><th>Doc.</th><th>Emisión</th><th>Vencimiento</th><th class="text-center">Mora</th><th class="text-end">Saldo</th><th>Tramo</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="s in saldos" :key="s.doc">
                    <td class="ps-3 fw-bold">{{ s.cliente }}</td>
                    <td class="font-monospace small">{{ s.doc }}</td>
                    <td class="small">{{ s.emision }}</td>
                    <td class="small">{{ s.vcto }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="s.mora > 90 ? 'bg-danger' : s.mora > 30 ? 'bg-warning text-dark' : s.mora > 0 ? 'bg-info text-white' : 'bg-success'">{{ s.mora }}d</span></td>
                    <td class="text-end fw-bold">{{ fmt(s.saldo) }}</td>
                    <td class="small text-muted">{{ s.tramo }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="s.estado === 'Judicial' ? 'bg-dark' : s.estado === 'Vencido' ? 'bg-danger' : 'bg-success'">{{ s.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- REGISTRO PAGOS / HISTORIAL -->
          <div v-else-if="['registro-pagos','aplicacion','historial-cobranzas'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Recibo</th><th>Cliente</th><th>Forma</th><th class="text-end">Monto</th><th>Banco</th><th class="text-end pe-3">Ref.</th></tr></thead>
                <tbody>
                  <tr v-for="c in cobros" :key="c.recibo">
                    <td class="ps-3">{{ c.fecha }}</td>
                    <td class="font-monospace small">{{ c.recibo }}</td>
                    <td class="fw-bold">{{ c.cliente }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.forma }}</span></td>
                    <td class="text-end fw-bold text-success">{{ fmt(c.monto) }}</td>
                    <td class="small text-muted">{{ c.banco }}</td>
                    <td class="text-end pe-3 font-monospace small">{{ c.ref }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- GESTIÓN COBRANZAS -->
          <div v-else-if="vistaActual === 'cobranzas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Cliente</th><th>Tipo</th><th>Resultado</th><th>Nota</th><th class="text-end pe-3">Usuario</th></tr></thead>
                <tbody>
                  <tr v-for="g in gestiones" :key="`${g.fecha}-${g.cliente}`">
                    <td class="ps-3">{{ g.fecha }}</td>
                    <td class="fw-bold">{{ g.cliente }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ g.tipo }}</span></td>
                    <td><span class="badge rounded-pill" :class="g.resultado === 'Compromiso Pago' ? 'bg-warning text-dark' : 'bg-secondary'">{{ g.resultado }}</span></td>
                    <td class="small text-muted">{{ g.nota }}</td>
                    <td class="text-end pe-3 small">{{ g.usuario }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CONDICIONES -->
          <div v-else-if="vistaActual === 'condiciones' || vistaActual === 'limites'">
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

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">💰</div><p>Vista en construcción</p></div>
        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="liveModalVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Registrar Pago</h5><button class="btn-close btn-close-white" @click="liveModalVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Cliente *</label><select class="form-select form-select-sm" v-model="pagoForm.cliente"><option v-for="c in clientes" :key="c.codigo" :value="c.nombre">{{ c.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Documento *</label><input type="text" class="form-control form-control-sm" v-model="pagoForm.documento" placeholder="FAC-001..."></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="pagoForm.fecha"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto *</label><input type="number" class="form-control form-control-sm" v-model="pagoForm.monto" min="0"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Forma de Pago</label><select class="form-select form-select-sm" v-model="pagoForm.forma"><option>Transferencia</option><option>Efectivo</option><option>Tarjeta</option><option>Cheque</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Referencia</label><input type="text" class="form-control form-control-sm" v-model="pagoForm.referencia"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="liveModalVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="guardarPago()">Registrar Pago</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalClienteVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nuevo Cliente</h5><button class="btn-close btn-close-white" @click="modalClienteVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">RUC / Cédula</label><input type="text" class="form-control form-control-sm" v-model="clienteForm.ruc"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Límite de Crédito</label><input type="number" class="form-control form-control-sm" v-model="clienteForm.limite"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Condición de Pago</label><select class="form-select form-select-sm" v-model="clienteForm.condicion"><option>Contado</option><option>Crédito 15 Días</option><option>Crédito 30 Días</option><option>Crédito 60 Días</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalClienteVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCliente()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalGestionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-warning"><h5 class="modal-title">Nueva Gestión de Cobranza</h5><button class="btn-close" @click="modalGestionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Cliente</label><select class="form-select form-select-sm" v-model="gestionForm.cliente"><option v-for="c in clientes" :key="c.codigo" :value="c.nombre">{{ c.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="gestionForm.tipo"><option>Llamada</option><option>Correo</option><option>Visita</option><option>WhatsApp</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nota / Resultado</label><textarea class="form-control form-control-sm" v-model="gestionForm.nota" rows="2"></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalGestionVisible = false">Cancelar</button>
            <button class="btn btn-warning btn-sm" @click="guardarGestion()">Registrar</button>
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
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'clientes', nombre: 'Cartera de Clientes' }, { id: 'limites', nombre: 'Límites de Crédito' }, { id: 'condiciones', nombre: 'Condiciones de Pago' }] },
  { titulo: 'Gestiones', id: 'gestiones', items: [{ id: 'estados-cuenta', nombre: 'Estados de Cuenta' }, { id: 'antiguedad', nombre: 'Antigüedad de Saldos' }, { id: 'registro-pagos', nombre: 'Registro de Pagos' }, { id: 'aplicacion', nombre: 'Aplicación de Pagos' }, { id: 'reversion', nombre: 'Reversión de Pagos' }, { id: 'cobranzas', nombre: 'Gestión de Cobranzas' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'vencidas', nombre: 'Cuentas Vencidas' }, { id: 'historial-cobranzas', nombre: 'Historial de Gestión' }, { id: 'reporte-antiguedad', nombre: 'Reporte General Aging' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Panel de Control CxC')
const openSection = ref('catalogos')

const totalCartera = ref(52450.00)
const totalVencido = ref(12300.50)
const cobradoMes = ref(18500.00)

const liveModalVisible = ref(false)
const modalClienteVisible = ref(false)
const modalGestionVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const pagoForm = reactive({ cliente: '', documento: '', fecha: today, monto: 0, forma: 'Transferencia', referencia: '' })
const clienteForm = reactive({ nombre: '', ruc: '', limite: 0, condicion: '30 Días' })
const gestionForm = reactive({ cliente: '', tipo: 'Llamada', nota: '' })

const clientes = ref([
  { codigo: 'C001', nombre: 'Corporación Favorita', ruc: '1790016919001', limite: 20000, usado: 15000, disponible: 5000, condicion: '30 Días' },
  { codigo: 'C002', nombre: 'Juan Pérez', ruc: '0912345678001', limite: 1000, usado: 575, disponible: 425, condicion: 'Contado' },
  { codigo: 'C003', nombre: 'Distribuidora ABC', ruc: '0990008881001', limite: 5000, usado: 4800, disponible: 200, condicion: '15 Días' }
])

const condiciones = ref([
  { codigo: 'CON', nombre: 'Contado', dias: 0 },
  { codigo: 'CR15', nombre: 'Crédito 15 Días', dias: 15 },
  { codigo: 'CR30', nombre: 'Crédito 30 Días', dias: 30 },
  { codigo: 'CR60', nombre: 'Crédito 60 Días', dias: 60 }
])

const saldos = ref([
  { cliente: 'Corporación Favorita', doc: 'FAC-540', emision: '2025-10-01', vcto: '2025-10-31', mora: 30, saldo: 5000.00, tramo: '30-60 días', estado: 'Vencido' },
  { cliente: 'Corporación Favorita', doc: 'FAC-602', emision: '2025-11-15', vcto: '2025-12-15', mora: 0, saldo: 10000.00, tramo: 'Por Vencer', estado: 'Corriente' },
  { cliente: 'Juan Pérez', doc: 'FAC-541', emision: '2025-11-29', vcto: '2025-11-29', mora: 1, saldo: 575.00, tramo: '1-30 días', estado: 'Vencido' },
  { cliente: 'Distribuidora ABC', doc: 'FAC-400', emision: '2025-08-01', vcto: '2025-08-15', mora: 105, saldo: 4800.00, tramo: '> 90 días', estado: 'Judicial' }
])

const cobros = ref([
  { fecha: '2025-11-28', recibo: 'REC-1001', cliente: 'Corporación Favorita', monto: 1150.00, forma: 'Transferencia', banco: 'Produbanco', ref: 'TRF-9988' }
])

const gestiones = ref([
  { fecha: '2025-11-28', cliente: 'Distribuidora ABC', tipo: 'Llamada', resultado: 'Compromiso Pago', nota: 'Prometió pagar el viernes', usuario: 'Agente 1' },
  { fecha: '2025-11-29', cliente: 'Juan Pérez', tipo: 'Correo', resultado: 'Enviado', nota: 'Recordatorio automático', usuario: 'Sistema' }
])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Panel de Control CxC' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarPago() {
  cobros.value.unshift({ fecha: pagoForm.fecha, recibo: `REC-${1000 + cobros.value.length + 1}`, cliente: pagoForm.cliente, monto: pagoForm.monto, forma: pagoForm.forma, banco: 'Banco Pichincha', ref: pagoForm.referencia || 'TRF-NEW' })
  cobradoMes.value += pagoForm.monto
  liveModalVisible.value = false
}

function guardarCliente() {
  clientes.value.push({ codigo: `C00${clientes.value.length + 1}`, ...clienteForm, usado: 0, disponible: clienteForm.limite })
  modalClienteVisible.value = false
}

function guardarGestion() {
  gestiones.value.unshift({ fecha: today, ...gestionForm, resultado: 'Pendiente', usuario: 'Admin' })
  modalGestionVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value.includes('antiguedad') || vistaActual.value.includes('vencidas')) {
    autoTable(doc, { startY: 30, head: [['Cliente', 'Doc.', 'Mora', 'Saldo', 'Estado']], body: saldos.value.map(s => [s.cliente, s.doc, s.mora, fmt(s.saldo), s.estado]) })
  }
  doc.save(`cxc_${vistaActual.value}.pdf`)
}
</script>
