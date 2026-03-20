<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">
      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Recursos Humanos</h6>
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
            <button v-if="vistaActual === 'empleados'" class="btn btn-primary btn-sm" @click="modalEmpleadoVisible = true">&#43; Empleado</button>
            <button v-if="vistaActual === 'calculo-nomina'" class="btn btn-success btn-sm" @click="modalNominaVisible = true">&#9654; Calcular Nómina</button>
            <button v-if="vistaActual === 'vacaciones'" class="btn btn-warning btn-sm" @click="modalVacacionVisible = true">&#43; Solicitud</button>
            <button v-if="['cargos','departamentos','conceptos','contratos'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalCatalogoVisible = true">&#43; Nuevo</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ empleados.length }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Total Empleados</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(costoNominaMes) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Costo Nómina / Mes</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-warning text-center p-4">
                  <h2 class="display-6 fw-bold">{{ vacacionesPendientes }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Vacaciones Pendientes</small>
                </div>
              </div>
            </div>
            <div class="bg-white rounded shadow-sm p-3">
              <h6 class="fw-bold mb-3">Empleados Activos</h6>
              <table class="table table-sm table-hover align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>ID</th><th>Nombre</th><th>Cargo</th><th>Departamento</th><th class="text-end">Salario</th><th class="text-center">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="e in empleados" :key="e.id">
                    <td class="font-monospace small fw-bold text-primary">{{ e.id }}</td>
                    <td class="fw-bold">{{ e.nombre }}</td>
                    <td class="small">{{ e.cargo }}</td>
                    <td class="small text-muted">{{ e.depto }}</td>
                    <td class="text-end fw-bold">{{ fmt(e.salario) }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="e.estado === 'Activo' ? 'bg-success' : 'bg-warning text-dark'">{{ e.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- EMPLEADOS -->
          <div v-else-if="vistaActual === 'empleados'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">ID</th><th>Nombre</th><th>Cargo</th><th>Departamento</th><th class="text-end">Salario</th><th>F. Ingreso</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="e in empleados" :key="e.id">
                    <td class="ps-3 font-monospace small fw-bold text-primary">{{ e.id }}</td>
                    <td class="fw-bold">{{ e.nombre }}</td>
                    <td class="small">{{ e.cargo }}</td>
                    <td class="small text-muted">{{ e.depto }}</td>
                    <td class="text-end fw-bold">{{ fmt(e.salario) }}</td>
                    <td class="small">{{ e.fechaIngreso }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="e.estado === 'Activo' ? 'bg-success' : 'bg-warning text-dark'">{{ e.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CALCULO NOMINA / HISTORIAL -->
          <div v-else-if="['calculo-nomina','pagos-nomina','planillas','historial'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Periodo</th><th>Fecha Pago</th><th class="text-end">Total Ingresos</th><th class="text-end">Total Egresos</th><th class="text-end">Neto a Pagar</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="h in historialNominas" :key="h.periodo">
                    <td class="ps-3 fw-bold">{{ h.periodo }}</td>
                    <td>{{ h.fecha }}</td>
                    <td class="text-end text-success">{{ fmt(h.totalIngresos) }}</td>
                    <td class="text-end text-danger">{{ fmt(h.totalEgresos) }}</td>
                    <td class="text-end fw-bold">{{ fmt(h.neto) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ h.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- VACACIONES -->
          <div v-else-if="['vacaciones','liquidaciones'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light"><tr class="text-uppercase small text-secondary"><th class="ps-3">Empleado</th><th>F. Inicio</th><th class="text-center">Días</th><th class="text-center pe-3">Estado</th></tr></thead>
                <tbody>
                  <tr v-for="v in vacaciones" :key="`${v.empleado}-${v.fechaInicio}`">
                    <td class="ps-3 fw-bold">{{ v.empleado }}</td>
                    <td>{{ v.fechaInicio }}</td>
                    <td class="text-center">{{ v.dias }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="v.estado === 'Aprobado' ? 'bg-success' : 'bg-warning text-dark'">{{ v.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- CATÁLOGOS (Cargos, Departamentos, etc.) -->
          <div v-else-if="['cargos','departamentos','conceptos','contratos','aportes','costos'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <div class="p-3">
                <h6 class="fw-bold mb-3">{{ tituloVista }}</h6>
                <div v-if="vistaActual === 'cargos'">
                  <table class="table table-sm table-hover align-middle mb-0">
                    <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Nombre</th><th class="text-end pe-3">Salario Base</th></tr></thead>
                    <tbody>
                      <tr v-for="c in cargos" :key="c.nombre"><td class="fw-bold">{{ c.nombre }}</td><td class="text-end pe-3">{{ fmt(c.base) }}</td></tr>
                    </tbody>
                  </table>
                </div>
                <div v-else-if="vistaActual === 'departamentos'">
                  <table class="table table-sm table-hover align-middle mb-0">
                    <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Departamento</th><th class="pe-3">Jefe</th></tr></thead>
                    <tbody>
                      <tr v-for="d in departamentos" :key="d.nombre"><td class="fw-bold">{{ d.nombre }}</td><td class="text-muted pe-3">{{ d.jefe }}</td></tr>
                    </tbody>
                  </table>
                </div>
                <div v-else-if="vistaActual === 'conceptos'">
                  <table class="table table-sm table-hover align-middle mb-0">
                    <thead class="table-light"><tr class="text-uppercase small text-secondary"><th>Nombre</th><th class="text-center pe-3">Tipo</th></tr></thead>
                    <tbody>
                      <tr v-for="c in conceptos" :key="c.nombre">
                        <td class="fw-bold">{{ c.nombre }}</td>
                        <td class="text-center pe-3"><span class="badge rounded-pill" :class="c.tipo === 'Ingreso' ? 'bg-success' : 'bg-danger'">{{ c.tipo }}</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-else>
                  <div class="text-center text-muted py-4"><div style="font-size:2rem;opacity:0.3;">📋</div><p>Registros de {{ tituloVista }}</p></div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5"><div style="font-size:3rem;opacity:0.2;">👥</div><p>Vista en construcción</p></div>
        </div>
      </div>
    </div>

    <!-- MODALES -->
    <div v-if="modalEmpleadoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nuevo Empleado</h5><button class="btn-close btn-close-white" @click="modalEmpleadoVisible = false"></button></div>
          <div class="modal-body">
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Nombres *</label><input type="text" class="form-control form-control-sm" v-model="empleadoForm.nombres"></div>
              <div class="col"><label class="form-label small fw-bold">Apellido *</label><input type="text" class="form-control form-control-sm" v-model="empleadoForm.apellido"></div>
            </div>
            <div class="mb-2 mt-2"><label class="form-label small fw-bold">Cédula *</label><input type="text" class="form-control form-control-sm" v-model="empleadoForm.cedula"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Cargo</label><select class="form-select form-select-sm" v-model="empleadoForm.cargo"><option v-for="c in cargos" :key="c.nombre" :value="c.nombre">{{ c.nombre }}</option></select></div>
              <div class="col"><label class="form-label small fw-bold">Departamento</label><select class="form-select form-select-sm" v-model="empleadoForm.departamento"><option v-for="d in departamentos" :key="d.nombre" :value="d.nombre">{{ d.nombre }}</option></select></div>
            </div>
            <div class="row g-2 mt-1">
              <div class="col"><label class="form-label small fw-bold">Salario *</label><input type="number" class="form-control form-control-sm" v-model="empleadoForm.salario" min="460"></div>
              <div class="col"><label class="form-label small fw-bold">F. Ingreso</label><input type="date" class="form-control form-control-sm" v-model="empleadoForm.fechaIngreso"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalEmpleadoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarEmpleado()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalNominaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Calcular Nómina</h5><button class="btn-close btn-close-white" @click="modalNominaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Periodo</label><input type="text" class="form-control form-control-sm" v-model="nominaForm.periodo" placeholder="Ej: Noviembre 2025"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha de Pago</label><input type="date" class="form-control form-control-sm" v-model="nominaForm.fechaPago"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Notas</label><textarea class="form-control form-control-sm" v-model="nominaForm.notas" rows="2"></textarea></div>
            <div class="alert alert-info small">Empleados a procesar: <strong>{{ empleados.length }}</strong></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalNominaVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="calcularNomina()">&#9654; Procesar</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="modalVacacionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Solicitud de Vacaciones</h5><button class="btn-close" @click="modalVacacionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Empleado</label><select class="form-select form-select-sm" v-model="vacacionForm.empleado"><option v-for="e in empleados" :key="e.id" :value="e.nombre">{{ e.nombre }}</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Días</label><input type="number" class="form-control form-control-sm" v-model="vacacionForm.dias" min="1"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha Inicio</label><input type="date" class="form-control form-control-sm" v-model="vacacionForm.fechaInicio"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalVacacionVisible = false">Cancelar</button>
            <button class="btn btn-warning btn-sm" @click="guardarVacacion()">Solicitar</button>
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
            <div class="mb-2"><label class="form-label small fw-bold">Detalle</label><input type="text" class="form-control form-control-sm" v-model="catalogoForm.detalle"></div>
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
  { titulo: 'Catálogos', id: 'catalogos', items: [{ id: 'empleados', nombre: 'Empleados' }, { id: 'cargos', nombre: 'Cargos' }, { id: 'departamentos', nombre: 'Departamentos' }, { id: 'conceptos', nombre: 'Deducciones e Ingresos' }, { id: 'contratos', nombre: 'Tipos de Contrato' }] },
  { titulo: 'Procesos', id: 'procesos', items: [{ id: 'calculo-nomina', nombre: 'Cálculo de Nómina' }, { id: 'pagos-nomina', nombre: 'Pago de Nómina' }, { id: 'vacaciones', nombre: 'Control Vacaciones' }, { id: 'liquidaciones', nombre: 'Liquidaciones' }, { id: 'aportes', nombre: 'Aportes y Contribuciones' }] },
  { titulo: 'Reportes', id: 'reportes', items: [{ id: 'planillas', nombre: 'Planillas General' }, { id: 'historial', nombre: 'Historial Empleado' }, { id: 'costos', nombre: 'Costos Laborales' }] }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Recursos Humanos y Nómina')
const openSection = ref('catalogos')

const costoNominaMes = ref(4850.00)
const vacacionesPendientes = ref(1)

const modalEmpleadoVisible = ref(false)
const modalNominaVisible = ref(false)
const modalVacacionVisible = ref(false)
const modalCatalogoVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const empleadoForm = reactive({ nombres: '', apellido: '', cedula: '', cargo: 'Contador', departamento: 'Finanzas', salario: 460, fechaIngreso: today })
const nominaForm = reactive({ periodo: 'Noviembre 2025', fechaPago: today, notas: '' })
const vacacionForm = reactive({ empleado: '', dias: 15, fechaInicio: today })
const catalogoForm = reactive({ nombre: '', detalle: '' })

const empleados = ref([
  { id: 'E001', nombre: 'Juan Perez', cargo: 'Contador', depto: 'Finanzas', salario: 1200.00, estado: 'Activo', fechaIngreso: '2023-01-15' },
  { id: 'E002', nombre: 'Maria Rodriguez', cargo: 'Gerente Ventas', depto: 'Comercial', salario: 2500.00, estado: 'Activo', fechaIngreso: '2022-05-10' },
  { id: 'E003', nombre: 'Pedro Diaz', cargo: 'Bodeguero', depto: 'Logística', salario: 600.00, estado: 'Activo', fechaIngreso: '2024-02-01' },
  { id: 'E004', nombre: 'Ana Lopez', cargo: 'Asistente', depto: 'Admin', salario: 550.00, estado: 'Permiso', fechaIngreso: '2023-11-20' }
])

const historialNominas = ref([
  { periodo: 'Octubre 2025', fecha: '2025-10-30', totalIngresos: 4850.00, totalEgresos: 458.50, neto: 4391.50, estado: 'Pagado' },
  { periodo: 'Septiembre 2025', fecha: '2025-09-30', totalIngresos: 4850.00, totalEgresos: 458.50, neto: 4391.50, estado: 'Pagado' }
])

const vacaciones = ref([
  { empleado: 'Juan Perez', fechaInicio: '2025-12-20', dias: 15, estado: 'Aprobado' }
])

const cargos = ref([{ nombre: 'Contador', base: 800 }, { nombre: 'Gerente', base: 2000 }, { nombre: 'Asistente', base: 550 }, { nombre: 'Bodeguero', base: 600 }])
const departamentos = ref([{ nombre: 'Finanzas', jefe: 'Juan Perez' }, { nombre: 'Comercial', jefe: 'Maria Rodriguez' }, { nombre: 'Logística', jefe: 'Pedro Diaz' }, { nombre: 'Admin', jefe: 'Ana Lopez' }])
const conceptos = ref([{ nombre: 'Horas Extras', tipo: 'Ingreso' }, { nombre: 'IESS Personal (9.45%)', tipo: 'Deducción' }, { nombre: 'Impuesto a la Renta', tipo: 'Deducción' }, { nombre: 'Décimo Tercero', tipo: 'Ingreso' }])

function seleccionarVista(item: { id: string; nombre: string }) { vistaActual.value = item.id; tituloVista.value = item.nombre }
function volverDashboard() { vistaActual.value = 'dashboard'; tituloVista.value = 'Recursos Humanos y Nómina' }
function toggleSection(id: string) { openSection.value = openSection.value === id ? '' : id }

function guardarEmpleado() {
  const id = `E00${empleados.value.length + 1}`
  empleados.value.push({ id, nombre: `${empleadoForm.nombres} ${empleadoForm.apellido}`, cargo: empleadoForm.cargo, depto: empleadoForm.departamento, salario: empleadoForm.salario, estado: 'Activo', fechaIngreso: empleadoForm.fechaIngreso })
  costoNominaMes.value += empleadoForm.salario
  modalEmpleadoVisible.value = false
}

function calcularNomina() {
  const totalIngresos = empleados.value.reduce((sum, e) => sum + e.salario, 0)
  const totalEgresos = totalIngresos * 0.0945
  historialNominas.value.unshift({ periodo: nominaForm.periodo, fecha: nominaForm.fechaPago, totalIngresos, totalEgresos, neto: totalIngresos - totalEgresos, estado: 'Pagado' })
  alert(`Nómina calculada para ${nominaForm.periodo}\nTotal: ${fmt(totalIngresos - totalEgresos)}`)
  modalNominaVisible.value = false
}

function guardarVacacion() {
  vacaciones.value.unshift({ ...vacacionForm, estado: 'Pendiente' })
  vacacionesPendientes.value++
  modalVacacionVisible.value = false
}

function guardarCatalogo() {
  if (vistaActual.value === 'cargos') cargos.value.push({ nombre: catalogoForm.nombre, base: 0 })
  else if (vistaActual.value === 'departamentos') departamentos.value.push({ nombre: catalogoForm.nombre, jefe: catalogoForm.detalle })
  else if (vistaActual.value === 'conceptos') conceptos.value.push({ nombre: catalogoForm.nombre, tipo: catalogoForm.detalle || 'Ingreso' })
  modalCatalogoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  if (vistaActual.value === 'empleados') {
    autoTable(doc, { startY: 30, head: [['ID', 'Nombre', 'Cargo', 'Salario', 'Estado']], body: empleados.value.map(e => [e.id, e.nombre, e.cargo, fmt(e.salario), e.estado]) })
  }
  doc.save(`nomina_${vistaActual.value}.pdf`)
}
</script>
