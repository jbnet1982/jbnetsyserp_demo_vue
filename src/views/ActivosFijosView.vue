<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Activos Fijos</h6>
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
            <button v-if="vistaActual === 'registro-activos'" class="btn btn-primary btn-sm" @click="modalActivoVisible = true">&#43; Alta de Activo</button>
            <button v-if="vistaActual === 'depreciacion'" class="btn btn-success btn-sm" @click="modalDepreciacionVisible = true">&#9654; Procesar</button>
            <button v-if="vistaActual === 'bajas'" class="btn btn-danger btn-sm" @click="modalBajaVisible = true">&#8681; Registrar Baja</button>
            <button v-if="['tipos-activo','ubicaciones','metodos','revalorizaciones'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalCatalogoVisible = true">&#43; Nuevo</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-3">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ activosOriginales.length }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Activos Registrados</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalActivosValor) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Valor en Libros</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalDepreciado) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Depreciado Total</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-0 shadow-sm border-top border-4 border-info text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(valorNetoTotal) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Valor Neto</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Activos Registrados</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Código</th><th>Nombre</th><th>Tipo</th><th>Ubicación</th><th class="text-end">Costo</th><th class="text-end">Valor Libros</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="a in activosOriginales" :key="a.codigo">
                    <td class="font-monospace small fw-bold text-primary">{{ a.codigo }}</td>
                    <td class="fw-bold">{{ a.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill small">{{ a.tipo }}</span></td>
                    <td class="small text-muted">{{ a.ubicacion }}</td>
                    <td class="text-end">{{ fmt(a.costo) }}</td>
                    <td class="text-end fw-bold">{{ fmt(a.valorLibros) }}</td>
                    <td class="text-center"><span class="badge bg-success rounded-pill">{{ a.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- REGISTRO DE ACTIVOS -->
          <div v-else-if="vistaActual === 'registro-activos'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Nombre</th><th>Tipo</th><th>Ubicación</th><th class="text-end">Costo</th><th class="text-end">Depreciación</th><th class="text-end">Valor Libros</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="a in activosOriginales" :key="a.codigo">
                    <td class="ps-3 font-monospace small fw-bold text-primary">{{ a.codigo }}</td>
                    <td class="fw-bold">{{ a.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill small">{{ a.tipo }}</span></td>
                    <td class="small text-muted">{{ a.ubicacion }}</td>
                    <td class="text-end">{{ fmt(a.costo) }}</td>
                    <td class="text-end text-danger">{{ fmt(a.depreciacion) }}</td>
                    <td class="text-end fw-bold text-success">{{ fmt(a.valorLibros) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ a.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- DEPRECIACIÓN -->
          <div v-else-if="vistaActual === 'depreciacion' || vistaActual === 'reporte-depreciacion'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Periodo</th><th>Fecha</th><th class="text-end">Total Depr.</th><th>Estado</th><th class="text-center pe-3">Usuario</th></tr></thead>
                <tbody>
                  <tr v-for="h in historialDepreciaciones" :key="h.periodo">
                    <td class="ps-3 fw-bold">{{ h.periodo }}</td>
                    <td>{{ h.fecha }}</td>
                    <td class="text-end text-danger fw-bold">{{ fmt(h.total) }}</td>
                    <td><span class="badge bg-success rounded-pill">{{ h.estado }}</span></td>
                    <td class="text-center pe-3 small">{{ h.usuario }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- BAJAS -->
          <div v-else-if="vistaActual === 'bajas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Código</th><th>Activo</th><th>Fecha Baja</th><th>Motivo</th><th class="text-end">Valor Residual</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="b in bajas" :key="b.codigo">
                    <td class="ps-3 font-monospace small fw-bold text-danger">{{ b.codigo }}</td>
                    <td>{{ b.activo }}</td>
                    <td>{{ b.fecha }}</td>
                    <td class="small text-muted">{{ b.motivo }}</td>
                    <td class="text-end">{{ fmt(b.valorResidual) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-secondary rounded-pill">{{ b.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CATÁLOGOS -->
          <div v-else-if="['tipos-activo','ubicaciones','metodos'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm p-3">
              <div v-if="vistaActual === 'tipos-activo'">
                <table class="table table-sm table-hover mb-0">
                  <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Nombre</th><th class="text-center">Vida Útil (años)</th><th>Cuenta</th></tr></thead>
                  <tbody>
                    <tr v-for="t in tiposActivos" :key="t.nombre"><td class="fw-bold">{{ t.nombre }}</td><td class="text-center">{{ t.vidaUtil }}</td><td class="font-monospace small text-muted">{{ t.cuenta }}</td></tr>
                  </tbody>
                </table>
              </div>
              <div v-else-if="vistaActual === 'ubicaciones'">
                <table class="table table-sm table-hover mb-0">
                  <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Nombre</th><th>Responsable</th></tr></thead>
                  <tbody>
                    <tr v-for="u in ubicaciones" :key="u.nombre"><td class="fw-bold">{{ u.nombre }}</td><td class="small">{{ u.responsable }}</td></tr>
                  </tbody>
                </table>
              </div>
              <div v-else-if="vistaActual === 'metodos'">
                <table class="table table-sm table-hover mb-0">
                  <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Nombre</th><th>Descripción</th></tr></thead>
                  <tbody>
                    <tr v-for="m in metodos" :key="m.nombre"><td class="fw-bold">{{ m.nombre }}</td><td class="small text-muted">{{ m.descripcion }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- REPORTES POR CATEGORÍA / UBICACIÓN -->
          <div v-else-if="['activos-categoria','activos-ubicacion'].includes(vistaActual)">
            <div class="row g-3">
              <div v-for="tipo in tiposActivos" :key="tipo.nombre" class="col-md-6">
                <div class="card border-0 shadow-sm p-3">
                  <h6 class="fw-bold text-primary">🏗️ {{ tipo.nombre }}</h6>
                  <div v-for="a in activosOriginales.filter(x => x.tipo === tipo.nombre)" :key="a.codigo" class="d-flex justify-content-between small py-1 border-bottom">
                    <span>{{ a.nombre }}</span>
                    <span class="fw-bold">{{ fmt(a.valorLibros) }}</span>
                  </div>
                  <div class="d-flex justify-content-between fw-bold mt-2">
                    <span>Total:</span>
                    <span class="text-success">{{ fmt(activosOriginales.filter(x => x.tipo === tipo.nombre).reduce((s, a) => s + a.valorLibros, 0)) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- REVALORIZACIONES -->
          <div v-else-if="vistaActual === 'revalorizaciones'">
            <div class="text-center text-muted p-5">
              <div style="font-size:3rem;opacity:0.2;">📈</div>
              <h5>Revalorizaciones de Activos</h5>
              <p>No hay revalorizaciones registradas para el periodo actual.</p>
              <button class="btn btn-outline-primary" @click="modalCatalogoVisible = true">+ Nueva Revalorización</button>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">🏗️</div><p>Vista en construcción</p></div>
        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="modalActivoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Alta de Activo Fijo</h5><button class="btn-close btn-close-white" @click="modalActivoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código *</label><input type="text" class="form-control form-control-sm" v-model="activoForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre *</label><input type="text" class="form-control form-control-sm" v-model="activoForm.nombre"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="activoForm.tipo"><option v-for="t in tiposActivos" :key="t.nombre" :value="t.nombre">{{ t.nombre }}</option></select></div>
              <div class="col"><label class="form-label small fw-bold">Ubicación</label><select class="form-select form-select-sm" v-model="activoForm.ubicacion"><option v-for="u in ubicaciones" :key="u.nombre" :value="u.nombre">{{ u.nombre }}</option></select></div>
            </div>
            <div class="row g-2 mt-1">
              <div class="col"><label class="form-label small fw-bold">Fecha Compra</label><input type="date" class="form-control form-control-sm" v-model="activoForm.fechaCompra"></div>
              <div class="col"><label class="form-label small fw-bold">Costo *</label><input type="number" class="form-control form-control-sm" v-model="activoForm.costo" min="0"></div>
              <div class="col"><label class="form-label small fw-bold">Vida Útil (años)</label><input type="number" class="form-control form-control-sm" v-model="activoForm.vidaUtil" min="1"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalActivoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarActivo()">Dar de Alta</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalBajaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white"><h5 class="modal-title">Baja de Activo</h5><button class="btn-close btn-close-white" @click="modalBajaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Activo *</label><select class="form-select form-select-sm" v-model="bajaForm.activo"><option v-for="a in activosOriginales" :key="a.codigo" :value="a.nombre">{{ a.codigo }} - {{ a.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha Baja</label><input type="date" class="form-control form-control-sm" v-model="bajaForm.fecha"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Motivo</label><textarea class="form-control form-control-sm" v-model="bajaForm.motivo" rows="2" placeholder="Robo, obsolescencia, siniestro..."></textarea></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalBajaVisible = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" @click="guardarBaja()">Registrar Baja</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalDepreciacionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Procesar Depreciación</h5><button class="btn-close btn-close-white" @click="modalDepreciacionVisible = false"></button></div>
          <div class="modal-body">
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Año</label><input type="number" class="form-control form-control-sm" v-model="depreciacionForm.anio" min="2020" max="2030"></div>
              <div class="col"><label class="form-label small fw-bold">Mes</label><select class="form-select form-select-sm" v-model="depreciacionForm.mes"><option>Enero</option><option>Febrero</option><option>Marzo</option><option>Abril</option><option>Mayo</option><option>Junio</option><option>Julio</option><option>Agosto</option><option>Septiembre</option><option>Octubre</option><option>Noviembre</option><option>Diciembre</option></select></div>
            </div>
            <div class="mt-3 alert alert-info small">
              Activos a depreciar: <strong>{{ activosOriginales.length }}</strong><br>
              Depreciación estimada: <strong>{{ fmt(totalDepreciado / 12) }}</strong>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalDepreciacionVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="procesarDepreciacion()">&#9654; Procesar</button>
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
            <div class="mb-2"><label class="form-label small fw-bold">Detalle</label><input type="text" class="form-control form-control-sm" v-model="catalogoForm.extra"></div>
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
import { ref, reactive, computed } from 'vue'
import { RouterLink } from 'vue-router'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

const menuEstructura = [
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'tipos-activo', nombre: 'Tipos de Activos' }, { id: 'ubicaciones', nombre: 'Ubicaciones' }, { id: 'metodos', nombre: 'Métodos de Depreciación' }] },
  { titulo: 'Gestión', id: 'gestion', items: [{ id: 'registro-activos', nombre: 'Registro de Activos' }, { id: 'depreciacion', nombre: 'Procesar Depreciación' }, { id: 'bajas', nombre: 'Baja de Activos' }, { id: 'revalorizaciones', nombre: 'Revalorizaciones' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'reporte-depreciacion', nombre: 'Informe Depreciaciones' }, { id: 'activos-categoria', nombre: 'Activos por Categoría' }, { id: 'activos-ubicacion', nombre: 'Activos por Ubicación' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Control de Activos Fijos')
const openSection = ref('catalogos')

const modalActivoVisible = ref(false)
const modalBajaVisible = ref(false)
const modalDepreciacionVisible = ref(false)
const modalCatalogoVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const activoForm = reactive({ codigo: '', nombre: '', tipo: 'Equipos Computo', ubicacion: 'Oficina Central', fechaCompra: today, costo: 0, vidaUtil: 3 })
const bajaForm = reactive({ activo: '', fecha: today, motivo: '' })
const depreciacionForm = reactive({ anio: 2025, mes: 'Noviembre' })
const catalogoForm = reactive({ nombre: '', extra: '' })

const activosOriginales = ref([
  { codigo: 'AF-001', nombre: 'Laptop Dell Latitude', tipo: 'Equipos Computo', ubicacion: 'Oficina Central', costo: 1200.00, depreciacion: 200.00, valorLibros: 1000.00, estado: 'Activo' },
  { codigo: 'AF-002', nombre: 'Escritorio Gerencial', tipo: 'Muebles y Enseres', ubicacion: 'Gerencia', costo: 850.00, depreciacion: 85.00, valorLibros: 765.00, estado: 'Activo' },
  { codigo: 'AF-003', nombre: 'Camioneta Toyota', tipo: 'Vehículos', ubicacion: 'Planta Durán', costo: 25000.00, depreciacion: 5000.00, valorLibros: 20000.00, estado: 'Activo' },
  { codigo: 'AF-004', nombre: 'Servidor Rack', tipo: 'Equipos Computo', ubicacion: 'Data Center', costo: 4500.00, depreciacion: 450.00, valorLibros: 4050.00, estado: 'Activo' }
])

const totalActivosValor = computed(() => activosOriginales.value.reduce((s, a) => s + a.valorLibros, 0))
const totalDepreciado = computed(() => activosOriginales.value.reduce((s, a) => s + a.depreciacion, 0))
const valorNetoTotal = computed(() => activosOriginales.value.reduce((s, a) => s + a.costo, 0))

const historialDepreciaciones = ref([
  { periodo: 'Octubre 2025', fecha: '2025-10-31', total: 450.25, estado: 'Contabilizado', usuario: 'Sistema' }
])

const bajas = ref([
  { codigo: 'AF-009', activo: 'Impresora Dañada', fecha: '2025-09-15', motivo: 'Obsolescencia', valorResidual: 0.00, estado: 'Procesado' }
])

const tiposActivos = ref([{ nombre: 'Equipos Computo', vidaUtil: 3, cuenta: '1.2.04' }, { nombre: 'Muebles y Enseres', vidaUtil: 10, cuenta: '1.2.03' }, { nombre: 'Vehículos', vidaUtil: 5, cuenta: '1.2.02' }])
const ubicaciones = ref([{ nombre: 'Oficina Central', responsable: 'J. Perez' }, { nombre: 'Gerencia', responsable: 'C. Torres' }, { nombre: 'Data Center', responsable: 'IT Dept' }, { nombre: 'Planta Durán', responsable: 'G. Mora' }])
const metodos = ref([{ nombre: 'Línea Recta', descripcion: 'Cuota constante anual' }, { nombre: 'Unidades de Producción', descripcion: 'Basado en uso' }])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Control de Activos Fijos' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarActivo() {
  const deprAnual = Number(activoForm.costo) / activoForm.vidaUtil
  activosOriginales.value.push({ ...activoForm, depreciacion: deprAnual / 12, valorLibros: Number(activoForm.costo) - deprAnual / 12, estado: 'Activo' })
  modalActivoVisible.value = false
}

function guardarBaja() {
  const idx = activosOriginales.value.findIndex(a => a.nombre === bajaForm.activo.split(' - ')[1])
  if (idx >= 0) {
    bajas.value.unshift({ codigo: activosOriginales.value[idx].codigo, activo: bajaForm.activo, fecha: bajaForm.fecha, motivo: bajaForm.motivo, valorResidual: 0, estado: 'Procesado' })
    activosOriginales.value.splice(idx, 1)
  }
  modalBajaVisible.value = false
}

function procesarDepreciacion() {
  const totalDepr = totalDepreciado.value / 12
  historialDepreciaciones.value.unshift({ periodo: `${depreciacionForm.mes} ${depreciacionForm.anio}`, fecha: today, total: totalDepr, estado: 'Contabilizado', usuario: 'Sistema' })
  alert(`Depreciación procesada para ${depreciacionForm.mes} ${depreciacionForm.anio}\nTotal: ${fmt(totalDepr)}`)
  modalDepreciacionVisible.value = false
}

function guardarCatalogo() {
  if (vistaActual.value === 'tipos-activo') tiposActivos.value.push({ nombre: catalogoForm.nombre, vidaUtil: 5, cuenta: catalogoForm.extra })
  else if (vistaActual.value === 'ubicaciones') ubicaciones.value.push({ nombre: catalogoForm.nombre, responsable: catalogoForm.extra })
  else if (vistaActual.value === 'metodos') metodos.value.push({ nombre: catalogoForm.nombre, descripcion: catalogoForm.extra })
  modalCatalogoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  doc.text(`JBNetsys ERP - ${new Date().toLocaleDateString()}`, 14, 28)
  if (vistaActual.value === 'registro-activos' || vistaActual.value === 'dashboard') {
    autoTable(doc, { startY: 35, head: [['Código', 'Nombre', 'Tipo', 'Costo', 'Depreciación', 'Val. Libros']], body: activosOriginales.value.map(a => [a.codigo, a.nombre, a.tipo, fmt(a.costo), fmt(a.depreciacion), fmt(a.valorLibros)]) })
  } else if (vistaActual.value === 'depreciacion') {
    autoTable(doc, { startY: 35, head: [['Periodo', 'Fecha', 'Total', 'Estado']], body: historialDepreciaciones.value.map(h => [h.periodo, h.fecha, fmt(h.total), h.estado]) })
  }
  doc.save(`activos_${vistaActual.value}.pdf`)
}
</script>
