<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">

      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Inventarios</h6>
        </div>
        <div class="accordion sidebar-accordion flex-grow-1" id="menuInv">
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
            <button v-if="vistaActual === 'productos'" class="btn btn-primary btn-sm" @click="modalProductoVisible = true">&#43; Producto</button>
            <button v-if="vistaActual === 'categorias'" class="btn btn-primary btn-sm" @click="modalCategoriaVisible = true">&#43; Categoría</button>
            <button v-if="vistaActual === 'bodegas'" class="btn btn-primary btn-sm" @click="modalBodegaVisible = true">&#43; Bodega</button>
            <button v-if="['entradas','salidas','transferencias','ajustes'].includes(vistaActual)" class="btn btn-primary btn-sm" @click="modalMovimientoVisible = true">&#43; Movimiento</button>
          </div>
        </div>

        <div class="p-4">

          <!-- DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-primary text-center p-4">
                  <h2 class="display-6 fw-bold">{{ totalProductos }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Total Productos</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(valorInventario) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Valor Inventario</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-info text-center p-4">
                  <h2 class="display-6 fw-bold">{{ totalMovimientosMes }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Movimientos / Mes</small>
                </div>
              </div>
            </div>
            <div class="text-center text-muted mt-5">
              <div style="font-size:4rem;opacity:0.25;">📦</div>
              <h4>Control de Inventarios</h4>
              <p>Seleccione una opción del menú lateral para comenzar.</p>
            </div>
          </div>

          <!-- PRODUCTOS -->
          <div v-else-if="vistaActual === 'productos'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Unidad</th>
                    <th class="text-end">Costo</th>
                    <th class="text-end">Precio</th>
                    <th class="text-center">Stock</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in listaProductos" :key="p.codigo">
                    <td class="ps-3 fw-bold text-primary font-monospace small">{{ p.codigo }}</td>
                    <td class="fw-bold text-dark">{{ p.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.categoria }}</span></td>
                    <td class="small text-muted">{{ p.unidad }}</td>
                    <td class="text-end">{{ fmt(p.costo) }}</td>
                    <td class="text-end fw-bold">{{ fmt(p.precio) }}</td>
                    <td class="text-center">
                      <span class="badge rounded-pill" :class="p.stock <= 5 ? 'bg-danger' : 'bg-success'">{{ p.stock }}</span>
                    </td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
              <div class="p-3 text-center" v-if="productos.length > 5">
                <button class="btn btn-link btn-sm text-decoration-none fw-bold" @click="showAll = !showAll">
                  {{ showAll ? 'Ver menos' : 'Ver todo' }}
                </button>
              </div>
            </div>
          </div>

          <!-- CATEGORIAS -->
          <div v-else-if="vistaActual === 'categorias'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre</th>
                    <th>Cuenta Contable</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in categorias" :key="c.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ c.codigo }}</td>
                    <td class="fw-bold">{{ c.nombre }}</td>
                    <td class="small font-monospace text-muted">{{ c.cuenta }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- UNIDADES -->
          <div v-else-if="vistaActual === 'unidades'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre</th>
                    <th class="text-center pe-3">Factor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="u in unidades" :key="u.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ u.codigo }}</td>
                    <td>{{ u.nombre }}</td>
                    <td class="text-center pe-3">{{ u.factor }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- BODEGAS -->
          <div v-else-if="vistaActual === 'bodegas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre</th>
                    <th>Ubicación</th>
                    <th>Responsable</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="b in bodegas" :key="b.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ b.codigo }}</td>
                    <td class="fw-bold">{{ b.nombre }}</td>
                    <td class="small text-muted">{{ b.ubicacion }}</td>
                    <td class="small">{{ b.responsable }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ b.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- MOVIMIENTOS (Entradas / Salidas / Transferencias / Ajustes) -->
          <div v-else-if="['entradas','salidas','transferencias','ajustes'].includes(vistaActual)">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha</th>
                    <th>Código</th>
                    <th>Tipo</th>
                    <th>Concepto</th>
                    <th>Bodega</th>
                    <th class="text-end">Total</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="m in movimientos" :key="m.codigo">
                    <td class="ps-3">{{ m.fecha }}</td>
                    <td class="font-monospace small">{{ m.codigo }}</td>
                    <td><span class="badge rounded-pill" :class="m.tipo === 'Entrada' ? 'bg-success' : m.tipo === 'Salida' ? 'bg-danger' : 'bg-info text-white'">{{ m.tipo }}</span></td>
                    <td class="small">{{ m.concepto }}</td>
                    <td class="small text-muted">{{ m.bodega }}</td>
                    <td class="text-end fw-bold">{{ fmt(m.total) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-secondary rounded-pill">{{ m.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- COSTEO -->
          <div v-else-if="vistaActual === 'costeo'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Periodo</th>
                    <th>Método</th>
                    <th>Fecha Proceso</th>
                    <th>Usuario</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in costeos" :key="c.periodo">
                    <td class="ps-3 fw-bold">{{ c.periodo }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.metodo }}</span></td>
                    <td>{{ c.fechaProc }}</td>
                    <td class="small">{{ c.usuario }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ c.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- KARDEX -->
          <div v-else-if="vistaActual === 'kardex'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha</th>
                    <th>Documento</th>
                    <th class="text-center">Tipo</th>
                    <th class="text-center">Entrada</th>
                    <th class="text-center">Salida</th>
                    <th class="text-center">Saldo</th>
                    <th class="text-end">Costo U.</th>
                    <th class="text-end pe-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(k, i) in kardex" :key="i">
                    <td class="ps-3">{{ k.fecha }}</td>
                    <td class="small">{{ k.doc }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="k.tipo === 'COM' ? 'bg-success' : k.tipo === 'VEN' ? 'bg-danger' : 'bg-secondary'">{{ k.tipo }}</span></td>
                    <td class="text-center text-success">{{ k.entrada || '-' }}</td>
                    <td class="text-center text-danger">{{ k.salida || '-' }}</td>
                    <td class="text-center fw-bold">{{ k.saldo }}</td>
                    <td class="text-end">{{ fmt(k.costoU) }}</td>
                    <td class="text-end pe-3 fw-bold">{{ fmt(k.total) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- EXISTENCIAS -->
          <div v-else-if="vistaActual === 'existencias'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Producto</th>
                    <th class="text-center">Bod. Principal</th>
                    <th class="text-center">Almacén Sur</th>
                    <th class="text-center">Total</th>
                    <th class="text-end pe-3">Costo Prom.</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="e in existencias" :key="e.codigo">
                    <td class="ps-3 font-monospace small fw-bold text-primary">{{ e.codigo }}</td>
                    <td class="fw-bold">{{ e.producto }}</td>
                    <td class="text-center">{{ e.bod1 }}</td>
                    <td class="text-center">{{ e.bod2 }}</td>
                    <td class="text-center fw-bold">{{ e.total }}</td>
                    <td class="text-end pe-3">{{ fmt(e.costoProm) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- BAJO STOCK -->
          <div v-else-if="vistaActual === 'bajo-stock'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Producto</th>
                    <th class="text-center">Stock Actual</th>
                    <th class="text-center">Stock Mínimo</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="b in bajoStock" :key="b.codigo">
                    <td class="ps-3 font-monospace small fw-bold text-primary">{{ b.codigo }}</td>
                    <td class="fw-bold">{{ b.producto }}</td>
                    <td class="text-center text-danger fw-bold">{{ b.stockActual }}</td>
                    <td class="text-center text-muted">{{ b.stockMin }}</td>
                    <td class="text-center pe-3"><span class="badge bg-danger rounded-pill">{{ b.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- VALORIZACIÓN -->
          <div v-else-if="vistaActual === 'valorizacion'">
            <div class="text-center text-muted p-5">
              <div style="font-size:3rem;opacity:0.2;">📊</div>
              <h5>Valorización de Inventario</h5>
              <p>Valor total al costo: <strong>{{ fmt(valorInventario) }}</strong></p>
            </div>
          </div>

          <div v-else class="text-center text-muted p-5">
            <div style="font-size:3rem;opacity:0.2;">📁</div>
            <p>Vista en construcción</p>
          </div>

        </div>
      </div>
    </div>

    <!-- MODALES -->

    <!-- Modal Producto -->
    <div v-if="modalProductoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white"><h5 class="modal-title">Nuevo Producto</h5><button class="btn-close btn-close-white" @click="modalProductoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código *</label><input type="text" class="form-control form-control-sm" v-model="productoForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre *</label><input type="text" class="form-control form-control-sm" v-model="productoForm.nombre"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Categoría</label><select class="form-select form-select-sm" v-model="productoForm.categoria"><option>Tecnología</option><option>Accesorios</option><option>Infraestructura</option><option>Conectividad</option></select></div>
              <div class="col"><label class="form-label small fw-bold">Unidad</label><select class="form-select form-select-sm" v-model="productoForm.unidad"><option>UND</option><option>MTR</option><option>KG</option></select></div>
            </div>
            <div class="row g-2 mt-1">
              <div class="col"><label class="form-label small fw-bold">Costo</label><input type="number" class="form-control form-control-sm" v-model="productoForm.costo" min="0"></div>
              <div class="col"><label class="form-label small fw-bold">Precio Venta</label><input type="number" class="form-control form-control-sm" v-model="productoForm.precio" min="0"></div>
              <div class="col"><label class="form-label small fw-bold">Stock Inicial</label><input type="number" class="form-control form-control-sm" v-model="productoForm.stockInicial" min="0"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalProductoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarProducto()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Categoría -->
    <div v-if="modalCategoriaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Categoría</h5><button class="btn-close" @click="modalCategoriaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="categoriaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="categoriaForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Cuenta Contable</label><input type="text" class="form-control form-control-sm" v-model="categoriaForm.cuenta"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCategoriaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCategoria()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Bodega -->
    <div v-if="modalBodegaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Bodega</h5><button class="btn-close" @click="modalBodegaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="bodegaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="bodegaForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Ubicación</label><input type="text" class="form-control form-control-sm" v-model="bodegaForm.ubicacion"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Responsable</label><input type="text" class="form-control form-control-sm" v-model="bodegaForm.responsable"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalBodegaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarBodega()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Movimiento -->
    <div v-if="modalMovimientoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white"><h5 class="modal-title">Nuevo Movimiento</h5><button class="btn-close btn-close-white" @click="modalMovimientoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Tipo</label><select class="form-select form-select-sm" v-model="movimientoForm.tipo"><option>Entrada</option><option>Salida</option><option>Transferencia</option><option>Ajuste</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Bodega</label><select class="form-select form-select-sm" v-model="movimientoForm.bodega"><option>Bodega Principal</option><option>Almacén Sur</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Concepto</label><input type="text" class="form-control form-control-sm" v-model="movimientoForm.concepto"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="movimientoForm.fecha"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalMovimientoVisible = false">Cancelar</button>
            <button class="btn btn-success btn-sm" @click="guardarMovimiento()">Procesar</button>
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
  {
    titulo: 'Catálogos', icono: 'cilList', id: 'catalogos',
    items: [
      { id: 'productos', nombre: 'Productos / Servicios' },
      { id: 'categorias', nombre: 'Categorías' },
      { id: 'unidades', nombre: 'Unidades de Medida' },
      { id: 'bodegas', nombre: 'Bodegas / Almacenes' }
    ]
  },
  {
    titulo: 'Movimientos', icono: 'cilSwapVertical', id: 'movimientos',
    items: [
      { id: 'entradas', nombre: 'Entradas Inventario' },
      { id: 'salidas', nombre: 'Salidas Inventario' },
      { id: 'transferencias', nombre: 'Transferencias Bodegas' },
      { id: 'ajustes', nombre: 'Ajustes Inventario' },
      { id: 'costeo', nombre: 'Proceso de Costeo' }
    ]
  },
  {
    titulo: 'Reportes', icono: 'cilChartLine', id: 'reportes',
    items: [
      { id: 'kardex', nombre: 'Kardex' },
      { id: 'existencias', nombre: 'Informe Existencias' },
      { id: 'valorizacion', nombre: 'Valorización Inventario' },
      { id: 'bajo-stock', nombre: 'Productos Bajo Stock' }
    ]
  }
]

const vistaActual = ref('dashboard')
const tituloVista = ref('Resumen de Inventarios')
const openSection = ref('catalogos')
const showAll = ref(false)

const totalProductos = ref(1450)
const valorInventario = ref(85400.50)
const totalMovimientosMes = ref(320)

const modalProductoVisible = ref(false)
const modalCategoriaVisible = ref(false)
const modalBodegaVisible = ref(false)
const modalMovimientoVisible = ref(false)

const today = new Date().toISOString().substring(0, 10)
const productoForm = reactive({ codigo: '', nombre: '', categoria: 'Tecnología', unidad: 'UND', costo: 0, precio: 0, stockInicial: 0 })
const categoriaForm = reactive({ codigo: '', nombre: '', cuenta: '' })
const bodegaForm = reactive({ codigo: '', nombre: '', ubicacion: '', responsable: '' })
const movimientoForm = reactive({ tipo: 'Entrada', bodega: 'Bodega Principal', concepto: '', fecha: today })

const productos = ref([
  { codigo: 'PRD-001', nombre: 'Laptop HP 15"', categoria: 'Tecnología', unidad: 'UND', costo: 450.00, precio: 650.00, stock: 15, estado: 'Activo' },
  { codigo: 'PRD-002', nombre: 'Mouse Logitech Inalámbrico', categoria: 'Accesorios', unidad: 'UND', costo: 12.50, precio: 25.00, stock: 120, estado: 'Activo' },
  { codigo: 'PRD-003', nombre: 'Servidor Dell PowerEdge', categoria: 'Infraestructura', unidad: 'UND', costo: 2500.00, precio: 3800.00, stock: 2, estado: 'Activo' },
  { codigo: 'PRD-004', nombre: 'Cable UTP Cat6 (Bobina)', categoria: 'Conectividad', unidad: 'MTR', costo: 80.00, precio: 140.00, stock: 50, estado: 'Activo' }
])

const listaProductos = computed(() => showAll.value ? productos.value : productos.value.slice(0, 5))

const categorias = ref([
  { codigo: 'CAT-01', nombre: 'Tecnología', cuenta: '1.4.01.01 Mercaderia', estado: 'Activo' },
  { codigo: 'CAT-02', nombre: 'Accesorios', cuenta: '1.4.01.02 Suministros', estado: 'Activo' }
])

const unidades = ref([
  { codigo: 'UND', nombre: 'Unidad', factor: 1 },
  { codigo: 'MTR', nombre: 'Metro', factor: 1 },
  { codigo: 'KG', nombre: 'Kilogramo', factor: 1 }
])

const bodegas = ref([
  { codigo: 'BOD-PRI', nombre: 'Bodega Principal', ubicacion: 'Matriz Norte', responsable: 'J. Perez', estado: 'Activo' },
  { codigo: 'BOD-SUR', nombre: 'Almacén Sur', ubicacion: 'Sucursal Sur', responsable: 'M. Diaz', estado: 'Activo' }
])

const movimientos = ref([
  { fecha: '30/11/2025', codigo: 'ING-0015', tipo: 'Entrada', concepto: 'Compra Proveedor ABC', bodega: 'Bodega Principal', total: 4500.00, estado: 'Procesado' },
  { fecha: '29/11/2025', codigo: 'EGR-0042', tipo: 'Salida', concepto: 'Venta Fact #1050', bodega: 'Bodega Principal', total: 650.00, estado: 'Procesado' },
  { fecha: '28/11/2025', codigo: 'TRF-0005', tipo: 'Transferencia', concepto: 'Reposición Stock', bodega: 'B. Principal -> A. Sur', total: 120.00, estado: 'Procesado' }
])

const costeos = ref([
  { periodo: 'Noviembre 2025', metodo: 'Promedio Ponderado', estado: 'Cerrado', fechaProc: '30/11/2025', usuario: 'Admin' },
  { periodo: 'Octubre 2025', metodo: 'Promedio Ponderado', estado: 'Cerrado', fechaProc: '31/10/2025', usuario: 'Admin' }
])

const kardex = ref([
  { fecha: '01/11/2025', doc: 'Saldo Inicial', tipo: 'INI', entrada: 10, salida: 0, saldo: 10, costoU: 450, total: 4500 },
  { fecha: '15/11/2025', doc: 'Compra 001', tipo: 'COM', entrada: 5, salida: 0, saldo: 15, costoU: 450, total: 2250 },
  { fecha: '20/11/2025', doc: 'Venta 105', tipo: 'VEN', entrada: 0, salida: 1, saldo: 14, costoU: 450, total: 450 }
])

const existencias = ref([
  { codigo: 'PRD-001', producto: 'Laptop HP 15"', bod1: 10, bod2: 5, total: 15, costoProm: 450.00 },
  { codigo: 'PRD-002', producto: 'Mouse Logitech', bod1: 80, bod2: 40, total: 120, costoProm: 12.50 }
])

const bajoStock = ref([
  { codigo: 'PRD-003', producto: 'Servidor Dell', stockActual: 2, stockMin: 5, estado: 'Crítico' },
  { codigo: 'PRD-009', producto: 'Impresora Epson', stockActual: 1, stockMin: 3, estado: 'Crítico' }
])

function seleccionarVista(item: { id: string; nombre: string }) {
  vistaActual.value = item.id
  tituloVista.value = item.nombre
}

function volverDashboard() {
  vistaActual.value = 'dashboard'
  tituloVista.value = 'Resumen de Inventarios'
}

function toggleSection(id: string) {
  openSection.value = openSection.value === id ? '' : id
}

function guardarProducto() {
  productos.value.push({ ...productoForm, stock: productoForm.stockInicial, estado: 'Activo' })
  alert('INTEGRACIÓN: Cuenta contable asignada según categoría.')
  modalProductoVisible.value = false
}

function guardarCategoria() {
  categorias.value.push({ ...categoriaForm, estado: 'Activo' })
  modalCategoriaVisible.value = false
}

function guardarBodega() {
  bodegas.value.push({ ...bodegaForm, estado: 'Activo' })
  modalBodegaVisible.value = false
}

function guardarMovimiento() {
  movimientos.value.unshift({ fecha: movimientoForm.fecha, codigo: 'MOV-NEW', tipo: movimientoForm.tipo, concepto: movimientoForm.concepto, bodega: movimientoForm.bodega, total: 0, estado: 'Procesado' })
  alert(`Movimiento Generado.\n>> ASIENTO CONTABLE CREADO AUTOMÁTICAMENTE <<\nTipo: ${movimientoForm.tipo}\nGlosa: ${movimientoForm.concepto}`)
  modalMovimientoVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  doc.text(`JBNetsys ERP - ${new Date().toLocaleDateString()}`, 14, 28)
  if (vistaActual.value === 'productos') {
    autoTable(doc, { startY: 35, head: [['Cod', 'Nombre', 'Stock', 'Costo', 'Precio']], body: productos.value.map(p => [p.codigo, p.nombre, p.stock, fmt(p.costo), fmt(p.precio)]) })
  } else if (vistaActual.value === 'existencias') {
    autoTable(doc, { startY: 35, head: [['Cod', 'Producto', 'Bod P', 'Bod S', 'Total']], body: existencias.value.map(e => [e.codigo, e.producto, e.bod1, e.bod2, e.total]) })
  } else if (vistaActual.value === 'kardex') {
    autoTable(doc, { startY: 35, head: [['Fecha', 'Doc', 'Ent', 'Sal', 'Sld', 'Costo', 'Total']], body: kardex.value.map(k => [k.fecha, k.doc, k.entrada, k.salida, k.saldo, fmt(k.costoU), fmt(k.total)]) })
  }
  doc.save(`Inv_${vistaActual.value}.pdf`)
}
</script>
