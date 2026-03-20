<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">

      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Bancos y Tesorería</h6>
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
            <button v-if="['ingresos','egresos'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="liveModalVisible = true">&#43; Transacción</button>
            <button v-if="vistaActual === 'cuentas-bancarias'" class="btn btn-primary btn-sm" @click="modalCuentaVisible = true">&#43; Cuenta</button>
            <button v-if="vistaActual === 'transferencias'" class="btn btn-primary btn-sm" @click="modalTransferenciaVisible = true">&#43; Transferencia</button>
            <button v-if="vistaActual === 'cheques'" class="btn btn-primary btn-sm" @click="modalChequeVisible = true">&#43; Cheque</button>
            <button v-if="vistaActual === 'caja-chica'" class="btn btn-primary btn-sm" @click="modalCajaVisible = true">&#43; Movimiento</button>
            <button v-if="vistaActual === 'conciliacion'" class="btn btn-success btn-sm" @click="modalConciliacionVisible = true">&#10003; Conciliar</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(saldoTotalBancos) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Saldo en Bancos</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-info text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(saldoCajaChica) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Caja Chica</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold text-warning">{{ porConciliar }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Por Conciliar</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Cuentas Bancarias</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Banco</th><th>Número</th><th>Tipo</th><th class="text-end">Saldo</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in cuentasBancarias" :key="c.numero">
                    <td class="fw-bold">🏦 {{ c.banco }}</td>
                    <td class="font-monospace small">{{ c.numero }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.tipo }}</span></td>
                    <td class="text-end fw-bold text-success">{{ fmt(c.saldo) }}</td>
                    <td class="text-center"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CUENTAS BANCARIAS -->
          <div v-else-if="vistaActual === 'cuentas-bancarias'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Banco</th><th>Número</th><th>Tipo</th><th>Moneda</th><th class="text-end">Saldo</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in cuentasBancarias" :key="c.numero">
                    <td class="ps-3 fw-bold">{{ c.banco }}</td>
                    <td class="font-monospace small">{{ c.numero }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.tipo }}</span></td>
                    <td>{{ c.moneda }}</td>
                    <td class="text-end fw-bold text-success">{{ fmt(c.saldo) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TIPOS TRANSACCIÓN -->
          <div v-else-if="vistaActual === 'tipos-transaccion'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th class="text-center pe-3">Efecto</th></tr></thead>
                <tbody>
                  <tr v-for="t in tiposTransaccion" :key="t.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ t.codigo }}</td>
                    <td>{{ t.nombre }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="t.efecto === 'Suma' ? 'bg-success' : t.efecto === 'Resta' ? 'bg-danger' : 'bg-secondary'">{{ t.efecto }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- INGRESOS / EGRESOS -->
          <div v-else-if="['ingresos','egresos','transferencias'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Tipo</th><th>Concepto</th><th>Banco</th><th class="text-end">Monto</th><th class="text-center">Conciliado</th><th class="text-end pe-3">Ref.</th></tr></thead>
                <tbody>
                  <tr v-for="t in listaTransacciones" :key="t.ref">
                    <td class="ps-3">{{ t.fecha }}</td>
                    <td><span class="badge rounded-pill" :class="t.tipo === 'Ingreso' ? 'bg-success' : 'bg-danger'">{{ t.tipo }}</span></td>
                    <td class="small">{{ t.concepto }}</td>
                    <td class="small text-muted">{{ t.banco }}</td>
                    <td class="text-end fw-bold" :class="t.tipo === 'Ingreso' ? 'text-success' : 'text-danger'">{{ fmt(t.monto) }}</td>
                    <td class="text-center"><span v-if="t.conciliado" class="text-success">&#10003;</span><span v-else class="text-warning">&#9679;</span></td>
                    <td class="text-end pe-3 font-monospace small">{{ t.ref }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CHEQUES -->
          <div v-else-if="vistaActual === 'cheques'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Número</th><th>Banco</th><th>Beneficiario</th><th class="text-end">Monto</th><th>F. Emisión</th><th>F. Cobro</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in cheques" :key="c.numero">
                    <td class="ps-3 fw-bold font-monospace">{{ c.numero }}</td>
                    <td class="small">{{ c.banco }}</td>
                    <td>{{ c.beneficiario }}</td>
                    <td class="text-end fw-bold">{{ fmt(c.monto) }}</td>
                    <td class="small">{{ c.fechaEmision }}</td>
                    <td class="small">{{ c.fechaCobro }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="c.estado === 'Girado' ? 'bg-success' : 'bg-warning text-dark'">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CAJA CHICA -->
          <div v-else-if="vistaActual === 'caja-chica'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Responsable</th><th>Concepto</th><th class="text-end">Monto</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in cajaChica" :key="c.concepto">
                    <td class="ps-3">{{ c.fecha }}</td>
                    <td>{{ c.responsable }}</td>
                    <td class="small">{{ c.concepto }}</td>
                    <td class="text-end fw-bold text-danger">{{ fmt(c.monto) }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="c.estado === 'Revisado' ? 'bg-success' : 'bg-warning text-dark'">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CONCILIACION -->
          <div v-else-if="vistaActual === 'conciliacion' || vistaActual === 'reporte-conciliacion'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Mes</th><th>Banco</th><th class="text-end">Saldo Libros</th><th class="text-end">Saldo Banco</th><th class="text-end">Diferencia</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="c in conciliaciones" :key="c.mes">
                    <td class="ps-3 fw-bold">{{ c.mes }}</td>
                    <td>{{ c.banco }}</td>
                    <td class="text-end">{{ fmt(c.saldoLibros) }}</td>
                    <td class="text-end">{{ fmt(c.saldoBanco) }}</td>
                    <td class="text-end" :class="c.diferencia === 0 ? 'text-success fw-bold' : 'text-danger fw-bold'">{{ fmt(c.diferencia) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- FLUJO DE CAJA -->
          <div v-else-if="vistaActual === 'flujo-caja' || vistaActual === 'estado-bancario'">
            <div class="bg-white rounded shadow-sm p-3">
              <div v-for="(r, i) in flujoCaja" :key="i" class="d-flex justify-content-between py-2"
                :class="{ 'fw-bold border-top': r.esTotal }">
                <span>{{ r.rubro }}</span>
                <span :class="r.valor < 0 ? 'text-danger' : 'text-success'">{{ fmt(r.valor) }}</span>
              </div>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5">
            <div style="font-size:3rem;opacity:0.2;">🏦</div>
            <p>Vista en construcción</p>
          </div>

        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="liveModalVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nueva Transacción</h5><button class="btn-close btn-close-white" @click="liveModalVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="transaccionForm.tipo"><option>Ingreso</option><option>Egreso</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Banco</label><select class="form-select form-select-sm" v-model="transaccionForm.banco"><option v-for="c in cuentasBancarias" :key="c.numero" :value="c.banco">{{ c.banco }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="transaccionForm.concepto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="transaccionForm.monto" min="0"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Referencia</label><input type="text" class="form-control form-control-sm" v-model="transaccionForm.referencia"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="liveModalVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarTransaccion()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalCuentaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Cuenta Bancaria</h5><button class="btn-close" @click="modalCuentaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Banco</label><input type="text" class="form-control form-control-sm" v-model="cuentaForm.banco"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Número de Cuenta</label><input type="text" class="form-control form-control-sm" v-model="cuentaForm.numero"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="cuentaForm.tipo"><option>Corriente</option><option>Ahorros</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Saldo Inicial</label><input type="number" class="form-control form-control-sm" v-model="cuentaForm.saldo"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCuentaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCuenta()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalChequeVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Cheque</h5><button class="btn-close" @click="modalChequeVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Número</label><input type="text" class="form-control form-control-sm" v-model="chequeForm.numero"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Beneficiario</label><input type="text" class="form-control form-control-sm" v-model="chequeForm.beneficiario"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="chequeForm.monto"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">F. Emisión</label><input type="date" class="form-control form-control-sm" v-model="chequeForm.fechaEmision"></div>
              <div class="col"><label class="form-label small fw-bold">F. Cobro</label><input type="date" class="form-control form-control-sm" v-model="chequeForm.fechaCobro"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalChequeVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCheque()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalCajaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Gasto Caja Chica</h5><button class="btn-close" @click="modalCajaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Responsable</label><input type="text" class="form-control form-control-sm" v-model="cajaForm.responsable"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="cajaForm.concepto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="cajaForm.monto"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCajaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCaja()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalTransferenciaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Transferencia</h5><button class="btn-close" @click="modalTransferenciaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Cuenta Origen</label><select class="form-select form-select-sm" v-model="transferenciaForm.origen"><option v-for="c in cuentasBancarias" :key="c.numero" :value="c.banco">{{ c.banco }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Cuenta Destino</label><select class="form-select form-select-sm" v-model="transferenciaForm.destino"><option v-for="c in cuentasBancarias" :key="c.numero" :value="c.banco">{{ c.banco }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="transferenciaForm.monto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="transferenciaForm.concepto"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalTransferenciaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarTransferencia()">Transferir</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalConciliacionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Conciliación Bancaria</h5><button class="btn-close btn-close-white" @click="modalConciliacionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Banco</label><select class="form-select form-select-sm" v-model="conciliacionForm.banco"><option v-for="c in cuentasBancarias" :key="c.numero" :value="c.banco">{{ c.banco }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Mes</label><input type="text" class="form-control form-control-sm" v-model="conciliacionForm.mes" placeholder="Ej: Noviembre 2025"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Saldo Según Banco</label><input type="number" class="form-control form-control-sm" v-model="conciliacionForm.saldoBanco"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalConciliacionVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="ejecutarConciliacion()">Conciliar</button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { RouterLink } from 'vue-router'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

const menuEstructura = [
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'cuentas-bancarias', nombre: 'Cuentas Bancarias' }, { id: 'tipos-transaccion', nombre: 'Tipos de Transacciones' }] },
  { titulo: 'Operaciones', id: 'operaciones', items: [{ id: 'ingresos', nombre: 'Ingresos Bancarios' }, { id: 'egresos', nombre: 'Egresos Bancarios' }, { id: 'transferencias', nombre: 'Transferencias' }, { id: 'cheques', nombre: 'Gestión de Cheques' }, { id: 'caja-chica', nombre: 'Gestión Caja Chica' }, { id: 'conciliacion', nombre: 'Conciliación Bancaria' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'estado-bancario', nombre: 'Estado de Cuenta' }, { id: 'reporte-conciliacion', nombre: 'Reporte Conciliación' }, { id: 'flujo-caja', nombre: 'Flujo de Caja' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Tesorería y Bancos')
const openSection = ref('catalogos')

const saldoTotalBancos = ref(45800.25)
const saldoCajaChica = ref(250.00)
const porConciliar = ref(3)

const liveModalVisible = ref(false)
const modalCuentaVisible = ref(false)
const modalTransferenciaVisible = ref(false)
const modalChequeVisible = ref(false)
const modalCajaVisible = ref(false)
const modalConciliacionVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const transaccionForm = reactive({ tipo: 'Ingreso', banco: '', concepto: '', monto: 0, referencia: '' })
const cuentaForm = reactive({ banco: '', numero: '', tipo: 'Corriente', moneda: 'USD', saldo: 0 })
const transferenciaForm = reactive({ origen: '', destino: '', monto: 0, concepto: '' })
const chequeForm = reactive({ numero: '', beneficiario: '', monto: 0, fechaEmision: today, fechaCobro: today })
const cajaForm = reactive({ responsable: '', concepto: '', monto: 0 })
const conciliacionForm = reactive({ banco: '', mes: '', saldoBanco: 0 })

const cuentasBancarias = ref([
  { banco: 'Banco Pichincha', numero: '2200334455', tipo: 'Corriente', moneda: 'USD', saldo: 25400.00, estado: 'Activo' },
  { banco: 'Banco Guayaquil', numero: '14558877', tipo: 'Ahorros', moneda: 'USD', saldo: 20400.25, estado: 'Activo' }
])

const tiposTransaccion = ref([
  { codigo: 'DEP', nombre: 'Depósito', efecto: 'Suma' },
  { codigo: 'TRF', nombre: 'Transferencia', efecto: 'Neutro' },
  { codigo: 'ND', nombre: 'Nota de Débito', efecto: 'Resta' },
  { codigo: 'NC', nombre: 'Nota de Crédito', efecto: 'Suma' },
  { codigo: 'CHQ', nombre: 'Cheque', efecto: 'Resta' }
])

const transacciones = ref([
  { fecha: '2025-11-29', tipo: 'Ingreso', concepto: 'Cobro Fac #540', banco: 'Banco Pichincha', monto: 1150.00, ref: 'TRF-9090', conciliado: true },
  { fecha: '2025-11-28', tipo: 'Egreso', concepto: 'Pago Proveedor ABC', banco: 'Banco Guayaquil', monto: 500.00, ref: 'TRF-1212', conciliado: false }
])

const listaTransacciones = computed(() => transacciones.value)

const cheques = ref([
  { numero: '000458', banco: 'Banco Pichincha', beneficiario: 'Juan Pérez (Arriendo)', monto: 850.00, fechaEmision: '2025-11-25', fechaCobro: '2025-11-30', estado: 'Emitido' },
  { numero: '000459', banco: 'Banco Pichincha', beneficiario: 'Seguros SA', monto: 1200.00, fechaEmision: '2025-11-28', fechaCobro: '2025-12-05', estado: 'Girado' }
])

const cajaChica = ref([
  { fecha: '2025-11-30', responsable: 'Maria Lopez', concepto: 'Compra agua y café', monto: 12.50, estado: 'Revisado' },
  { fecha: '2025-11-29', responsable: 'Jose Diaz', concepto: 'Taxi Mensajería', monto: 5.00, estado: 'Pendiente' }
])

const conciliaciones = ref([
  { mes: 'Octubre 2025', banco: 'Banco Pichincha', saldoLibros: 22000, saldoBanco: 22000, diferencia: 0, estado: 'Conciliado' }
])

const flujoCaja = ref([
  { rubro: 'SALDO INICIAL', valor: 40000.00, esTotal: true },
  { rubro: 'Ingresos por Ventas', valor: 15000.00, esTotal: false },
  { rubro: 'Pago Proveedores', valor: -8000.00, esTotal: false },
  { rubro: 'Gastos Operativos', valor: -1200.00, esTotal: false },
  { rubro: 'SALDO FINAL', valor: 45800.00, esTotal: true }
])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Tesorería y Bancos' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarTransaccion() {
  transacciones.value.unshift({ fecha: today, tipo: transaccionForm.tipo, concepto: transaccionForm.concepto, banco: transaccionForm.banco, monto: transaccionForm.monto, ref: transaccionForm.referencia || 'TRF-NEW', conciliado: false })
  liveModalVisible.value = false
}

function guardarCuenta() {
  cuentasBancarias.value.push({ ...cuentaForm, estado: 'Activo' })
  saldoTotalBancos.value += cuentaForm.saldo
  modalCuentaVisible.value = false
}

function guardarTransferencia() {
  transacciones.value.unshift({ fecha: today, tipo: 'Transferencia', concepto: `Transferencia: ${transferenciaForm.concepto}`, banco: transferenciaForm.origen, monto: transferenciaForm.monto, ref: 'TRF-NEW', conciliado: false })
  modalTransferenciaVisible.value = false
}

function guardarCheque() {
  cheques.value.unshift({ ...chequeForm, banco: 'Banco Pichincha', estado: 'Emitido' })
  modalChequeVisible.value = false
}

function guardarCaja() {
  cajaChica.value.unshift({ fecha: today, ...cajaForm, estado: 'Pendiente' })
  saldoCajaChica.value -= cajaForm.monto
  modalCajaVisible.value = false
}

function ejecutarConciliacion() {
  const libros = cuentasBancarias.value.find(c => c.banco === conciliacionForm.banco)?.saldo || 0
  conciliaciones.value.unshift({ mes: conciliacionForm.mes, banco: conciliacionForm.banco, saldoLibros: libros, saldoBanco: conciliacionForm.saldoBanco, diferencia: libros - conciliacionForm.saldoBanco, estado: 'Conciliado' })
  modalConciliacionVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'cuentas-bancarias') {
    autoTable(doc, { startY: 30, head: [['Banco', 'Número', 'Tipo', 'Saldo']], body: cuentasBancarias.value.map(c => [c.banco, c.numero, c.tipo, fmt(c.saldo)]) })
  }
  doc.save(`bancos_${vistaActual.value}.pdf`)
}
</script>
