<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Cuentas por Pagar</h6>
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
            <button v-if="vistaActual === 'ingreso-facturas'" class="btn btn-primary btn-sm" @click="modalFacturaVisible = true">&#43; Factura</button>
            <button v-if="vistaActual === 'registro-pagos'" class="btn btn-primary btn-sm" @click="modalPagoVisible = true">&#43; Pago</button>
            <button v-if="vistaActual === 'retenciones'" class="btn btn-primary btn-sm" @click="modalRetencionVisible = true">&#43; Retención</button>
            <button v-if="vistaActual === 'programacion'" class="btn btn-primary btn-sm" @click="modalProgramacionVisible = true">&#43; Programar</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-danger text-center p-4">
                  <h2 class="display-6 fw-bold text-danger">{{ fmt(deudaTotal) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Deuda Total</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold text-success">{{ fmt(pagosMes) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Pagos del Mes</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold text-warning">{{ fmt(vencido) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Vencido</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Facturas de Compra Pendientes</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Proveedor</th><th>Número</th><th>Vencimiento</th><th class="text-end">Total</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="f in facturasCompra" :key="f.numero">
                    <td class="fw-bold">{{ f.proveedor }}</td>
                    <td class="font-monospace small">{{ f.numero }}</td>
                    <td>{{ f.vence }}</td>
                    <td class="text-end fw-bold">{{ fmt(f.total) }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="f.estado === 'Pagada' ? 'bg-success' : 'bg-warning text-dark'">{{ f.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- PROVEEDORES -->
          <div v-else-if="vistaActual === 'proveedores'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th>RUC</th><th>Categoría</th><th>Contacto</th><th>Teléfono</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="p in proveedores" :key="p.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ p.codigo }}</td>
                    <td class="fw-bold">{{ p.nombre }}</td>
                    <td class="font-monospace small">{{ p.ruc }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.categoria }}</span></td>
                    <td class="small">{{ p.contacto }}</td>
                    <td class="small text-muted">{{ p.telefono }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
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

          <!-- FACTURAS DE COMPRA -->
          <div v-else-if="['ingreso-facturas','notas-credito','notas-debito'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Número</th><th>Proveedor</th><th class="text-end">Subtotal</th><th class="text-end">IVA</th><th class="text-end">Total</th><th>Vence</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="f in facturasCompra" :key="f.numero">
                    <td class="ps-3">{{ f.fecha }}</td>
                    <td class="font-monospace small">{{ f.numero }}</td>
                    <td class="fw-bold">{{ f.proveedor }}</td>
                    <td class="text-end">{{ fmt(f.subtotal) }}</td>
                    <td class="text-end text-warning">{{ fmt(f.iva) }}</td>
                    <td class="text-end fw-bold">{{ fmt(f.total) }}</td>
                    <td class="small">{{ f.vence }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="f.estado === 'Pagada' ? 'bg-success' : 'bg-warning text-dark'">{{ f.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- RETENCIONES -->
          <div v-else-if="vistaActual === 'retenciones'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Número</th><th>Proveedor</th><th>Factura Ref.</th><th class="text-end">Monto</th><th>Concepto</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="r in retenciones" :key="r.numero">
                    <td class="ps-3">{{ r.fecha }}</td>
                    <td class="font-monospace small fw-bold">{{ r.numero }}</td>
                    <td>{{ r.proveedor }}</td>
                    <td class="font-monospace small text-muted">{{ r.facturaRef }}</td>
                    <td class="text-end fw-bold text-danger">{{ fmt(r.monto) }}</td>
                    <td class="small text-muted">{{ r.concepto }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ r.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- PROGRAMACIÓN -->
          <div v-else-if="vistaActual === 'programacion'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha Pago</th><th>Proveedor</th><th class="text-end">Monto</th><th>Prioridad</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="p in programacion" :key="`${p.fechaPago}-${p.proveedor}`">
                    <td class="ps-3 fw-bold">{{ p.fechaPago }}</td>
                    <td>{{ p.proveedor }}</td>
                    <td class="text-end fw-bold">{{ fmt(p.monto) }}</td>
                    <td><span class="badge rounded-pill" :class="p.prioridad === 'Alta' ? 'bg-danger' : p.prioridad === 'Media' ? 'bg-warning text-dark' : 'bg-secondary'">{{ p.prioridad }}</span></td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="p.estado === 'Programado' ? 'bg-primary' : 'bg-secondary'">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- REGISTRO DE PAGOS / SALDOS / VENCIDAS -->
          <div v-else-if="['registro-pagos','vencidas','saldos-proveedor','proyeccion'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Fecha</th><th>Número</th><th>Proveedor</th><th>Factura</th><th>Forma</th><th>Banco</th><th class="text-end pe-3">Monto</th></tr></thead>
                <tbody>
                  <tr v-for="p in pagosRealizados" :key="p.numero">
                    <td class="ps-3">{{ p.fecha }}</td>
                    <td class="font-monospace small fw-bold">{{ p.numero }}</td>
                    <td>{{ p.proveedor }}</td>
                    <td class="font-monospace small text-muted">{{ p.factura }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.forma }}</span></td>
                    <td class="small">{{ p.banco }}</td>
                    <td class="text-end pe-3 fw-bold text-success">{{ fmt(p.monto) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">💳</div><p>Vista en construcción</p></div>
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
            <div class="mb-2"><label class="form-label small fw-bold">Categoría</label><select class="form-select form-select-sm" v-model="proveedorForm.categoria"><option>Tecnología</option><option>Suministros</option><option>Servicios</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Teléfono</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.telefono"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Dirección</label><input type="text" class="form-control form-control-sm" v-model="proveedorForm.direccion"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalProveedorVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarProveedor()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalFacturaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Ingresar Factura de Compra</h5><button class="btn-close btn-close-white" @click="modalFacturaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor *</label><select class="form-select form-select-sm" v-model="facturaForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Número Factura *</label><input type="text" class="form-control form-control-sm" v-model="facturaForm.numero"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="facturaForm.fecha"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Base</label><input type="number" class="form-control form-control-sm" v-model="facturaForm.base"></div>
              <div class="col"><label class="form-label small fw-bold">IVA 15%</label><input type="number" class="form-control form-control-sm" :value="(Number(facturaForm.base) * 0.15).toFixed(2)" readonly></div>
            </div>
            <div class="mb-2 mt-2"><label class="form-label small fw-bold">Condición</label><select class="form-select form-select-sm" v-model="facturaForm.condicion"><option>Contado</option><option>30 Días</option><option>15 Días</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalFacturaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarFactura()">Registrar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalPagoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Registrar Pago</h5><button class="btn-close btn-close-white" @click="modalPagoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor</label><select class="form-select form-select-sm" v-model="pagoForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Factura</label><input type="text" class="form-control form-control-sm" v-model="pagoForm.factura"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="pagoForm.monto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Forma</label><select class="form-select form-select-sm" v-model="pagoForm.forma"><option>Transferencia</option><option>Efectivo</option><option>Cheque</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Banco</label><select class="form-select form-select-sm" v-model="pagoForm.banco"><option>Banco Pichincha</option><option>Banco Guayaquil</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalPagoVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="guardarPago()">Pagar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalRetencionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Retención</h5><button class="btn-close" @click="modalRetencionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor</label><select class="form-select form-select-sm" v-model="retencionForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Factura Referencia</label><input type="text" class="form-control form-control-sm" v-model="retencionForm.facturaRef"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="retencionForm.concepto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="retencionForm.monto" step="0.01"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalRetencionVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarRetencion()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalProgramacionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Programar Pago</h5><button class="btn-close" @click="modalProgramacionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Proveedor</label><select class="form-select form-select-sm" v-model="programacionForm.proveedor"><option v-for="p in proveedores" :key="p.codigo" :value="p.nombre">{{ p.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha Pago</label><input type="date" class="form-control form-control-sm" v-model="programacionForm.fechaPago"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="programacionForm.monto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Prioridad</label><select class="form-select form-select-sm" v-model="programacionForm.prioridad"><option>Alta</option><option>Media</option><option>Baja</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalProgramacionVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarProgramacion()">Programar</button>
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
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'proveedores', nombre: 'Proveedores' }, { id: 'condiciones', nombre: 'Condiciones de Pago' }] },
  { titulo: 'Operaciones', id: 'operaciones', items: [{ id: 'ingreso-facturas', nombre: 'Facturas de Compra' }, { id: 'notas-credito', nombre: 'Notas de Crédito' }, { id: 'notas-debito', nombre: 'Notas de Débito' }, { id: 'retenciones', nombre: 'Retenciones' }, { id: 'programacion', nombre: 'Programación de Pagos' }, { id: 'registro-pagos', nombre: 'Registro de Pagos' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'vencidas', nombre: 'CxP Vencidas' }, { id: 'saldos-proveedor', nombre: 'Saldos por Proveedor' }, { id: 'proyeccion', nombre: 'Proyección de Pagos' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Gestión de Proveedores')
const openSection = ref('catalogos')

const deudaTotal = ref(25400.00)
const pagosMes = ref(8500.00)
const vencido = ref(4200.00)

const modalProveedorVisible = ref(false)
const modalFacturaVisible = ref(false)
const modalPagoVisible = ref(false)
const modalRetencionVisible = ref(false)
const modalProgramacionVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const proveedorForm = reactive({ ruc: '', nombre: '', categoria: 'Servicios', telefono: '', direccion: '' })
const facturaForm = reactive({ proveedor: '', numero: '', fecha: today, condicion: '30 Días', base: 0 })
const pagoForm = reactive({ proveedor: '', factura: '', monto: 0, forma: 'Transferencia', banco: 'Banco Pichincha' })
const retencionForm = reactive({ proveedor: '', facturaRef: '', concepto: '', monto: 0 })
const programacionForm = reactive({ proveedor: '', fechaPago: today, monto: 0, prioridad: 'Media' })

const proveedores = ref([
  { codigo: 'PRV-001', nombre: 'TechSolutions S.A.', ruc: '1799998888001', categoria: 'Tecnología', contacto: 'Roberto Gomez', telefono: '099123456', estado: 'Activo' },
  { codigo: 'PRV-002', nombre: 'Insumos de Oficina Ltda.', ruc: '0991231231001', categoria: 'Suministros', contacto: 'Maria Paz', telefono: '042223334', estado: 'Activo' },
  { codigo: 'PRV-003', nombre: 'Servicios de Limpieza Express', ruc: '1722223334001', categoria: 'Servicios', contacto: 'Luis Diaz', telefono: '098765432', estado: 'Activo' }
])

const condiciones = ref([
  { codigo: '01', nombre: 'Contado', dias: 0 },
  { codigo: '02', nombre: 'Crédito 15 Días', dias: 15 },
  { codigo: '03', nombre: 'Crédito 30 Días', dias: 30 }
])

const facturasCompra = ref([
  { fecha: '2025-11-20', numero: '001-001-0000458', proveedor: 'TechSolutions S.A.', subtotal: 2000.00, iva: 300.00, total: 2300.00, vence: '2025-12-20', estado: 'Pendiente', saldo: 2300.00 },
  { fecha: '2025-11-25', numero: '002-001-0000120', proveedor: 'Insumos de Oficina', subtotal: 150.00, iva: 22.50, total: 172.50, vence: '2025-11-25', estado: 'Pagada', saldo: 0.00 }
])

const retenciones = ref([
  { fecha: '2025-11-25', numero: 'RET-00150', proveedor: 'Insumos de Oficina', facturaRef: '0000120', monto: 2.63, concepto: '1.75% Bienes', estado: 'Autorizada' }
])

const pagosRealizados = ref([
  { fecha: '2025-11-25', numero: 'EGR-550', proveedor: 'Insumos de Oficina', factura: '0000120', forma: 'Transferencia', banco: 'Banco Pichincha', monto: 169.87 }
])

const programacion = ref([
  { fechaPago: '2025-12-05', proveedor: 'TechSolutions S.A.', monto: 1000.00, prioridad: 'Alta', estado: 'Programado' },
  { fechaPago: '2025-12-20', proveedor: 'TechSolutions S.A.', monto: 1300.00, prioridad: 'Media', estado: 'Pendiente' }
])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Gestión de Proveedores' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarProveedor() {
  proveedores.value.push({ codigo: `PRV-00${proveedores.value.length + 1}`, ...proveedorForm, contacto: '', estado: 'Activo' })
  modalProveedorVisible.value = false
}

function guardarFactura() {
  const iva = Number(facturaForm.base) * 0.15
  facturasCompra.value.unshift({ fecha: facturaForm.fecha, numero: facturaForm.numero, proveedor: facturaForm.proveedor, subtotal: Number(facturaForm.base), iva, total: Number(facturaForm.base) + iva, vence: today, estado: 'Pendiente', saldo: Number(facturaForm.base) + iva })
  deudaTotal.value += Number(facturaForm.base) + iva
  modalFacturaVisible.value = false
}

function guardarPago() {
  pagosRealizados.value.unshift({ fecha: today, numero: `EGR-${550 + pagosRealizados.value.length + 1}`, ...pagoForm })
  pagosMes.value += pagoForm.monto
  modalPagoVisible.value = false
}

function guardarRetencion() {
  retenciones.value.unshift({ fecha: today, numero: `RET-00${retenciones.value.length + 151}`, ...retencionForm, estado: 'Autorizada' })
  modalRetencionVisible.value = false
}

function guardarProgramacion() {
  programacion.value.unshift({ ...programacionForm, estado: 'Programado' })
  modalProgramacionVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'proveedores') {
    autoTable(doc, { startY: 30, head: [['Código', 'Nombre', 'RUC', 'Estado']], body: proveedores.value.map(p => [p.codigo, p.nombre, p.ruc, p.estado]) })
  } else if (vistaActual.value === 'ingreso-facturas') {
    autoTable(doc, { startY: 30, head: [['Número', 'Proveedor', 'Total', 'Estado']], body: facturasCompra.value.map(f => [f.numero, f.proveedor, fmt(f.total), f.estado]) })
  }
  doc.save(`cxp_${vistaActual.value}.pdf`)
}
</script>
