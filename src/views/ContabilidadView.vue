<template>
  <div class="container-fluid p-0">
    <div class="row g-0" style="min-height: 100vh;">

      <!-- SIDEBAR -->
      <div class="col-md-3 col-xl-2 bg-dark text-white p-0 d-flex flex-column" style="min-height: 100vh;">
        <div class="p-3 border-bottom border-secondary">
          <RouterLink to="/" class="btn btn-outline-light btn-sm w-100 mb-3">&#8592; Volver al Panel</RouterLink>
          <h6 class="text-uppercase text-muted mb-0 small fw-bold">Contabilidad General</h6>
        </div>

        <div class="accordion sidebar-accordion flex-grow-1" id="menuContab">
          <div v-for="(grupo, idx) in menuEstructura" :key="grupo.id" class="accordion-item">
            <h2 class="accordion-header">
              <button
                class="accordion-button"
                :class="{ collapsed: openSection !== grupo.id }"
                @click="toggleSection(grupo.id)"
              >
                {{ grupo.titulo }}
              </button>
            </h2>
            <div class="accordion-collapse" :class="{ show: openSection === grupo.id || idx === 0 && openSection === '' }">
              <div class="accordion-body p-0">
                <button
                  v-for="item in grupo.items"
                  :key="item.id"
                  class="nav-btn-item"
                  :class="{ active: vistaActual === item.id }"
                  @click="seleccionarVista(item)"
                >
                  &bull; {{ item.nombre }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="p-3 border-top border-secondary">
          <button class="btn btn-outline-secondary btn-sm w-100" @click="volverDashboard()">
            &#9654; Ir al Resumen
          </button>
        </div>
      </div>

      <!-- CONTENIDO PRINCIPAL -->
      <div class="col-md-9 col-xl-10 bg-light">
        <!-- Header dinámico -->
        <div class="bg-white py-3 px-4 border-bottom d-flex justify-content-between align-items-center shadow-sm">
          <h5 class="fw-bold text-dark mb-0">{{ tituloVista }}</h5>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" @click="exportarPDF()">&#128196; PDF</button>
            <button v-if="vistaActual === 'asientos-manuales'" class="btn btn-primary btn-sm" @click="liveModalVisible = true">&#43; Nuevo</button>
            <button v-if="vistaActual === 'plan-cuentas'" class="btn btn-primary btn-sm" @click="modalCuentaVisible = true">&#43; Cuenta</button>
            <button v-if="vistaActual === 'tipos-cuentas'" class="btn btn-primary btn-sm" @click="modalTipoCuentaVisible = true">&#43; Tipo</button>
            <button v-if="vistaActual === 'centros-costo'" class="btn btn-primary btn-sm" @click="modalCentroCostoVisible = true">&#43; Centro</button>
            <button v-if="vistaActual === 'sucursales'" class="btn btn-primary btn-sm" @click="modalSucursalVisible = true">&#43; Sucursal</button>
            <button v-if="vistaActual === 'monedas'" class="btn btn-primary btn-sm" @click="modalMonedaVisible = true">&#43; Moneda</button>
            <button v-if="vistaActual === 'asientos-recurrentes'" class="btn btn-primary btn-sm" @click="modalRecurrenteVisible = true">&#8635; Nueva</button>
            <button v-if="vistaActual === 'importacion'" class="btn btn-primary btn-sm" @click="modalImportacionVisible = true">&#8679; Importar</button>
            <button v-if="vistaActual === 'plantillas'" class="btn btn-primary btn-sm" @click="modalPlantillaVisible = true">&#43; Plantilla</button>
            <button v-if="vistaActual === 'cierre-mensual'" class="btn btn-primary btn-sm" @click="toggleModalCierre('Cierre Mensual')">&#128274; Ejecutar Cierre</button>
            <button v-if="vistaActual === 'reapertura'" class="btn btn-outline-danger btn-sm" @click="toggleModalCierre('Reapertura')">&#128275; Reapertura</button>
          </div>
        </div>

        <div class="p-4">

          <!-- 1. DASHBOARD -->
          <div v-if="vistaActual === 'dashboard'">
            <div class="row g-4 mb-4">
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-success text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalActivos) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Activos</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-danger text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(totalPasivos) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Pasivos</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card border-0 shadow-sm border-top border-4 border-info text-center p-4">
                  <h2 class="display-6 fw-bold">{{ fmt(patrimonioNeto) }}</h2>
                  <small class="text-uppercase fw-bold text-muted">Patrimonio</small>
                </div>
              </div>
            </div>
            <div class="text-center text-muted mt-5">
              <div style="font-size:4rem; opacity:0.25;">📊</div>
              <h4>Bienvenido al Área Contable</h4>
              <p>Seleccione un módulo del menú lateral para comenzar.</p>
            </div>
          </div>

          <!-- 2. ASIENTOS MANUALES -->
          <div v-else-if="vistaActual === 'asientos-manuales'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha / Código</th>
                    <th>Descripción</th>
                    <th>Cuenta</th>
                    <th class="text-end">Débito</th>
                    <th class="text-end">Crédito</th>
                    <th class="text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in listaVisible" :key="item.codigo">
                    <td class="ps-3">
                      <div class="fw-bold text-dark">{{ item.fecha }}</div>
                      <div class="small text-muted font-monospace">{{ item.codigo }}</div>
                    </td>
                    <td class="fw-bold">{{ item.desc }}</td>
                    <td><span class="badge bg-light text-dark border">{{ item.cuenta }}</span></td>
                    <td class="text-end fw-semibold text-success">{{ item.debito > 0 ? fmt(item.debito) : '-' }}</td>
                    <td class="text-end fw-semibold text-danger">{{ item.credito > 0 ? fmt(item.credito) : '-' }}</td>
                    <td class="text-center">
                      <span class="badge rounded-pill" :class="item.estado === 'Posteado' ? 'bg-success' : 'bg-warning text-dark'">{{ item.estado }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="p-3 text-center" v-if="asientos.length > 5">
                <button class="btn btn-link btn-sm text-decoration-none fw-bold" @click="showAll = !showAll">
                  {{ showAll ? 'Ver menos' : 'Ver todo' }}
                </button>
              </div>
            </div>
          </div>

          <!-- 3. PLAN DE CUENTAS -->
          <div v-else-if="vistaActual === 'plan-cuentas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre de la Cuenta</th>
                    <th class="text-center">Tipo</th>
                    <th class="text-center">Nivel</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in planCuentas" :key="c.codigo" :class="{ 'table-light': c.nivel === 1 }">
                    <td class="ps-3 fw-bold">{{ c.codigo }}</td>
                    <td>
                      <div class="d-flex align-items-center" :style="{ paddingLeft: (c.nivel - 1) * 20 + 'px' }">
                        <span class="me-2" :class="c.tipo === 'Detalle' ? 'text-success' : 'text-warning'">
                          {{ c.tipo === 'Detalle' ? '📄' : '📁' }}
                        </span>
                        <span :class="{ 'fw-bold text-dark': c.nivel < 3 }">{{ c.nombre }}</span>
                      </div>
                    </td>
                    <td class="text-center">
                      <span class="badge rounded-pill" :class="c.tipo === 'Grupo' ? 'bg-primary' : (c.tipo === 'SubGrupo' ? 'bg-info' : 'bg-light text-dark border')">{{ c.tipo }}</span>
                    </td>
                    <td class="text-center text-muted font-monospace">{{ c.nivel }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 4. TIPOS DE CUENTAS -->
          <div v-else-if="vistaActual === 'tipos-cuentas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Clasificación</th>
                    <th>Naturaleza</th>
                    <th>Descripción</th>
                    <th class="text-end pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="t in tiposCuentas" :key="t.codigo">
                    <td class="ps-3"><div class="border rounded bg-light d-inline-block px-2 py-1 fw-bold text-primary">{{ t.codigo }}</div></td>
                    <td class="fw-bold text-dark">{{ t.nombre }}</td>
                    <td><span class="badge rounded-pill" :class="t.naturaleza.includes('Deudora') ? 'bg-info text-white' : 'bg-warning text-dark'">{{ t.naturaleza }}</span></td>
                    <td class="text-muted small">{{ t.descripcion }}</td>
                    <td class="text-end pe-3"><span class="badge bg-success rounded-pill">Activo</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 5. CENTROS DE COSTO -->
          <div v-else-if="vistaActual === 'centros-costo'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Centro de Costo</th>
                    <th>Categoría</th>
                    <th>Responsable</th>
                    <th class="text-end">Presupuesto</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in centrosCosto" :key="c.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ c.codigo }}</td>
                    <td class="fw-bold text-dark">{{ c.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ c.categoria }}</span></td>
                    <td>
                      <div class="d-flex align-items-center">
                        <div class="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center me-2 small" style="width:24px;height:24px;">{{ c.responsable.charAt(0) }}</div>
                        <span class="small fw-semibold">{{ c.responsable }}</span>
                      </div>
                    </td>
                    <td class="text-end fw-bold">{{ fmt(c.presupuesto) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">Activo</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 6. SUCURSALES -->
          <div v-else-if="vistaActual === 'sucursales'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Sucursal</th>
                    <th>Ubicación</th>
                    <th>Contacto</th>
                    <th>Responsable</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="s in sucursales" :key="s.codigo">
                    <td class="ps-3 fw-bold text-primary">{{ s.codigo }}</td>
                    <td class="fw-bold text-dark">{{ s.nombre }}</td>
                    <td>
                      <small class="d-block fw-bold">📍 {{ s.ciudad }}</small>
                      <small class="text-muted">{{ s.direccion }}</small>
                    </td>
                    <td class="small">{{ s.telefono }}</td>
                    <td class="small fw-semibold">{{ s.responsable }}</td>
                    <td class="text-center pe-3"><span class="badge rounded-pill" :class="s.estado === 'Activo' ? 'bg-success' : 'bg-warning text-dark'">{{ s.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 7. MONEDAS -->
          <div v-else-if="vistaActual === 'monedas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">ISO Código</th>
                    <th>Nombre Moneda</th>
                    <th>Tasa Cambio</th>
                    <th class="text-center">Moneda Base</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="m in monedas" :key="m.codigo" :class="{ 'table-light': m.esBase }">
                    <td class="ps-3">
                      <div class="d-flex align-items-center">
                        <div class="border rounded bg-white px-2 me-2 fw-bold small shadow-sm">{{ m.simbolo }}</div>
                        <span class="fw-bold text-primary">{{ m.codigo }}</span>
                      </div>
                    </td>
                    <td class="fw-bold">{{ m.nombre }}</td>
                    <td class="font-monospace">{{ m.tasa.toFixed(4) }}</td>
                    <td class="text-center">
                      <span v-if="m.esBase" class="badge bg-success rounded-pill">BASE FUNCIONAL</span>
                      <span v-else class="text-muted small">-</span>
                    </td>
                    <td class="text-center pe-3"><span class="badge bg-success rounded-pill">{{ m.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 8. ASIENTOS RECURRENTES -->
          <div v-else-if="vistaActual === 'asientos-recurrentes'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Plantilla / Descripción</th>
                    <th>Frecuencia</th>
                    <th class="text-center">Próxima Ejecución</th>
                    <th class="text-end">Monto Estimado</th>
                    <th class="text-center pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in asientosRecurrentes" :key="r.nombre">
                    <td class="ps-3 fw-bold text-primary">&#8635; {{ r.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ r.frecuencia }}</span></td>
                    <td class="text-center">
                      <div class="small fw-bold">{{ r.proximaFecha }}</div>
                      <div class="text-muted" style="font-size:0.75rem;">(Día {{ r.diaEjecucion }})</div>
                    </td>
                    <td class="text-end fw-semibold">{{ fmt(r.monto) }}</td>
                    <td class="text-center pe-3"><span class="badge bg-success">{{ r.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 9. IMPORTACIÓN -->
          <div v-else-if="vistaActual === 'importacion'">
            <div class="text-center p-5 mb-4 rounded border bg-white" style="border-style:dashed !important; border-color:#ccc !important;">
              <div style="font-size:3rem; opacity:0.3;">&#9729;</div>
              <h5>Zona de Carga</h5>
              <button class="btn btn-outline-primary" @click="modalImportacionVisible = true">Subir Archivo</button>
            </div>
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha</th>
                    <th>Archivo</th>
                    <th>Registros</th>
                    <th class="text-end pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="i in historialImportaciones" :key="i.archivo">
                    <td class="ps-3 fw-bold">{{ i.fecha }}</td>
                    <td>{{ i.archivo }}</td>
                    <td>{{ i.registros }}</td>
                    <td class="text-end pe-3"><span class="badge" :class="i.estado === 'Completado' ? 'bg-success' : 'bg-warning text-dark'">{{ i.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 10. PLANTILLAS -->
          <div v-else-if="vistaActual === 'plantillas'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Código</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th class="text-center">Items</th>
                    <th class="text-end pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in plantillasAsientos" :key="p.codigo">
                    <td class="ps-3 fw-bold">{{ p.codigo }}</td>
                    <td>{{ p.nombre }}</td>
                    <td><span class="badge bg-info text-white rounded-pill">{{ p.categoria }}</span></td>
                    <td class="text-center">{{ p.items }}</td>
                    <td class="text-end pe-3"><span class="badge bg-success rounded-pill">{{ p.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 11. CIERRE MENSUAL -->
          <div v-else-if="vistaActual === 'cierre-mensual' || vistaActual === 'cierre-anual' || vistaActual === 'estados-periodo'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Periodo</th>
                    <th>Inicio</th>
                    <th>Fin</th>
                    <th class="text-center">Estado</th>
                    <th class="text-end pe-3">Fecha Cierre</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in periodosContables" :key="p.mes">
                    <td class="ps-3 fw-bold">{{ p.mes }}</td>
                    <td>{{ p.inicio }}</td>
                    <td>{{ p.fin }}</td>
                    <td class="text-center"><span class="badge rounded-pill" :class="p.estado === 'Abierto' ? 'bg-success' : 'bg-secondary'">{{ p.estado }}</span></td>
                    <td class="text-end pe-3 text-muted">{{ p.cierre }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 12. REAPERTURA -->
          <div v-else-if="vistaActual === 'reapertura'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Periodo</th>
                    <th>Fecha</th>
                    <th>Usuario</th>
                    <th>Motivo</th>
                    <th class="text-end pe-3">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in reaperturas" :key="r.periodo">
                    <td class="ps-3 fw-bold">{{ r.periodo }}</td>
                    <td>{{ r.fecha }}</td>
                    <td>{{ r.usuario }}</td>
                    <td class="small text-muted">{{ r.motivo }}</td>
                    <td class="text-end pe-3"><span class="badge bg-info text-white rounded-pill">{{ r.estado }}</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 13. LIBRO DIARIO -->
          <div v-else-if="vistaActual === 'libro-diario'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha</th>
                    <th>Código</th>
                    <th>Cuenta</th>
                    <th>Glosa</th>
                    <th class="text-end">Debe</th>
                    <th class="text-end pe-3">Haber</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in reporteDiario" :key="i">
                    <td class="ps-3">{{ r.fecha }}</td>
                    <td class="font-monospace small">{{ r.codigo }}</td>
                    <td class="small">{{ r.cuenta }}</td>
                    <td class="small">{{ r.desc }}</td>
                    <td class="text-end text-success fw-semibold">{{ r.debe > 0 ? fmt(r.debe) : '-' }}</td>
                    <td class="text-end pe-3 text-danger fw-semibold">{{ r.haber > 0 ? fmt(r.haber) : '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 14. LIBRO MAYOR -->
          <div v-else-if="vistaActual === 'libro-mayor'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Cuenta</th>
                    <th class="text-end">Saldo Anterior</th>
                    <th class="text-end">Débitos</th>
                    <th class="text-end">Créditos</th>
                    <th class="text-end pe-3">Saldo Actual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in reporteMayor" :key="i">
                    <td class="ps-3 fw-bold small">{{ r.cuenta }}</td>
                    <td class="text-end">{{ fmt(r.saldoAnt) }}</td>
                    <td class="text-end text-success">{{ fmt(r.debitos) }}</td>
                    <td class="text-end text-danger">{{ fmt(r.creditos) }}</td>
                    <td class="text-end pe-3 fw-bold">{{ fmt(r.saldoAct) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 15. BALANCE COMPROBACION -->
          <div v-else-if="vistaActual === 'balance-comprobacion'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Cuenta</th>
                    <th class="text-end">S. Inicial</th>
                    <th class="text-end">Débito</th>
                    <th class="text-end">Crédito</th>
                    <th class="text-end pe-3">S. Final</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in reporteBalanceComprobacion" :key="i">
                    <td class="ps-3 fw-bold">{{ r.cuenta }}</td>
                    <td class="text-end">{{ fmt(r.sInicial) }}</td>
                    <td class="text-end text-success">{{ fmt(r.debito) }}</td>
                    <td class="text-end text-danger">{{ fmt(r.credito) }}</td>
                    <td class="text-end pe-3 fw-bold">{{ fmt(r.sFinal) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- 16. ESTADO RESULTADOS -->
          <div v-else-if="vistaActual === 'estado-resultados'">
            <div class="bg-white rounded shadow-sm p-3">
              <div v-for="(r, i) in reporteEstadoResultados" :key="i"
                class="d-flex justify-content-between py-2"
                :class="{ 'border-top fw-bold': r.tipo === 'Total', 'fw-bold text-primary': r.tipo === 'Titulo' }">
                <span>{{ r.rubro }}</span>
                <span>{{ fmt(r.valor) }}</span>
              </div>
            </div>
          </div>

          <!-- 17. BALANCE GENERAL -->
          <div v-else-if="vistaActual === 'balance-general'">
            <div class="bg-white rounded shadow-sm p-3">
              <div v-for="(r, i) in reporteBalanceGeneral" :key="i"
                class="d-flex justify-content-between py-2"
                :class="{ 'fw-bold text-dark border-bottom': r.nivel === 1, 'ps-3 text-muted small': r.nivel === 2 }">
                <span>{{ r.rubro }}</span>
                <span>{{ fmt(r.valor) }}</span>
              </div>
            </div>
          </div>

          <!-- 18. FLUJO EFECTIVO -->
          <div v-else-if="vistaActual === 'flujo-efectivo'">
            <div class="bg-white rounded shadow-sm p-3">
              <div v-for="(r, i) in reporteFlujo" :key="i"
                class="d-flex justify-content-between py-2"
                :class="{ 'fw-bold border-top border-bottom': r.esTotal }">
                <span>{{ r.actividad }}</span>
                <span :class="r.valor < 0 ? 'text-danger' : 'text-success'">{{ fmt(r.valor) }}</span>
              </div>
            </div>
          </div>

          <!-- 19. MOVIMIENTOS POR CUENTA -->
          <div v-else-if="vistaActual === 'movimientos-cuenta'">
            <div class="bg-white rounded shadow-sm">
              <table class="table table-hover table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr class="text-uppercase small text-secondary">
                    <th class="ps-3">Fecha</th>
                    <th>Referencia</th>
                    <th>Glosa</th>
                    <th class="text-end">Débito</th>
                    <th class="text-end">Crédito</th>
                    <th class="text-end pe-3">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(r, i) in reporteMovimientosCuenta" :key="i">
                    <td class="ps-3">{{ r.fecha }}</td>
                    <td class="font-monospace small">{{ r.referencia }}</td>
                    <td class="small">{{ r.glosa }}</td>
                    <td class="text-end text-success">{{ r.debito > 0 ? fmt(r.debito) : '-' }}</td>
                    <td class="text-end text-danger">{{ r.credito > 0 ? fmt(r.credito) : '-' }}</td>
                    <td class="text-end pe-3 fw-bold">{{ fmt(r.saldo) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Vista no encontrada -->
          <div v-else class="text-center text-muted p-5">
            <div style="font-size:3rem;opacity:0.2;">📁</div>
            <p>Vista en construcción</p>
          </div>

        </div>
      </div>
    </div>

    <!-- ==================== MODALES ==================== -->

    <!-- Modal: Nuevo Asiento -->
    <div v-if="liveModalVisible" class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title">Nuevo Asiento Manual</h5>
            <button type="button" class="btn-close btn-close-white" @click="liveModalVisible = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3"><label class="form-label small fw-bold">Fecha</label><input type="date" class="form-control form-control-sm" v-model="asientoForm.fecha"></div>
            <div class="mb-3"><label class="form-label small fw-bold">Descripción</label><input type="text" class="form-control form-control-sm" v-model="asientoForm.desc" placeholder="Glosa del asiento"></div>
            <div class="mb-3"><label class="form-label small fw-bold">Cuenta</label><input type="text" class="form-control form-control-sm" v-model="asientoForm.cuenta" placeholder="Cuenta contable"></div>
            <div class="row g-2">
              <div class="col">
                <label class="form-label small fw-bold">Tipo</label>
                <select class="form-select form-select-sm" v-model="asientoForm.tipo">
                  <option value="debito">Débito</option>
                  <option value="credito">Crédito</option>
                </select>
              </div>
              <div class="col">
                <label class="form-label small fw-bold">Monto</label>
                <input type="number" class="form-control form-control-sm" v-model="asientoForm.monto" min="0">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="liveModalVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarAsiento()">&#128190; Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Nueva Cuenta -->
    <div v-if="modalCuentaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Cuenta Contable</h5><button class="btn-close" @click="modalCuentaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="cuentaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="cuentaForm.nombre"></div>
            <div class="row g-2">
              <div class="col">
                <label class="form-label small fw-bold">Tipo</label>
                <select class="form-select form-select-sm" v-model="cuentaForm.tipo">
                  <option>Grupo</option><option>SubGrupo</option><option>Detalle</option>
                </select>
              </div>
              <div class="col">
                <label class="form-label small fw-bold">Nivel</label>
                <input type="number" class="form-control form-control-sm" v-model="cuentaForm.nivel" min="1" max="6">
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCuentaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCuenta()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Tipo Cuenta -->
    <div v-if="modalTipoCuentaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Tipo de Cuenta</h5><button class="btn-close" @click="modalTipoCuentaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="tipoCuentaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="tipoCuentaForm.nombre"></div>
            <div class="mb-2">
              <label class="form-label small fw-bold">Naturaleza</label>
              <select class="form-select form-select-sm" v-model="tipoCuentaForm.naturaleza">
                <option>Deudora (Saldo Deudor)</option><option>Acreedora (Saldo Acreedor)</option>
              </select>
            </div>
            <div class="mb-2"><label class="form-label small fw-bold">Descripción</label><input type="text" class="form-control form-control-sm" v-model="tipoCuentaForm.descripcion"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalTipoCuentaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarTipoCuenta()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Centro de Costo -->
    <div v-if="modalCentroCostoVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Centro de Costo</h5><button class="btn-close" @click="modalCentroCostoVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="centroCostoForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="centroCostoForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Categoría</label><select class="form-select form-select-sm" v-model="centroCostoForm.categoria"><option>Administrativo</option><option>Comercial</option><option>Producción</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Responsable</label><input type="text" class="form-control form-control-sm" v-model="centroCostoForm.responsable"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Presupuesto</label><input type="number" class="form-control form-control-sm" v-model="centroCostoForm.presupuesto"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCentroCostoVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarCentroCosto()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Sucursal -->
    <div v-if="modalSucursalVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Sucursal</h5><button class="btn-close" @click="modalSucursalVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Ciudad</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.ciudad"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Dirección</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.direccion"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Teléfono</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.telefono"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Responsable</label><input type="text" class="form-control form-control-sm" v-model="sucursalForm.responsable"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalSucursalVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarSucursal()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Moneda -->
    <div v-if="modalMonedaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Moneda</h5><button class="btn-close" @click="modalMonedaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código ISO</label><input type="text" class="form-control form-control-sm" v-model="monedaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="monedaForm.nombre"></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Símbolo</label><input type="text" class="form-control form-control-sm" v-model="monedaForm.simbolo"></div>
              <div class="col"><label class="form-label small fw-bold">Tasa</label><input type="number" step="0.0001" class="form-control form-control-sm" v-model="monedaForm.tasa"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalMonedaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarMoneda()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Asiento Recurrente -->
    <div v-if="modalRecurrenteVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nuevo Asiento Recurrente</h5><button class="btn-close" @click="modalRecurrenteVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="recurrenteForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Frecuencia</label><select class="form-select form-select-sm" v-model="recurrenteForm.frecuencia"><option>Mensual</option><option>Bimensual</option><option>Trimestral</option></select></div>
            <div class="row g-2">
              <div class="col"><label class="form-label small fw-bold">Día Ejecución</label><input type="number" class="form-control form-control-sm" v-model="recurrenteForm.diaEjecucion" min="1" max="31"></div>
              <div class="col"><label class="form-label small fw-bold">Monto</label><input type="number" class="form-control form-control-sm" v-model="recurrenteForm.monto"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalRecurrenteVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarRecurrente()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Importación -->
    <div v-if="modalImportacionVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Importar Archivo</h5><button class="btn-close" @click="modalImportacionVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Tipo de Carga</label><select class="form-select form-select-sm" v-model="importForm.tipoCarga"><option>Asientos</option><option>Catálogo</option></select></div>
            <div class="mb-2"><label class="form-label small fw-bold">Archivo (demo)</label><input type="text" class="form-control form-control-sm" v-model="importForm.archivo" placeholder="archivo.xlsx"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Descripción</label><input type="text" class="form-control form-control-sm" v-model="importForm.descripcion"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalImportacionVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarImportacion()">Importar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Plantilla -->
    <div v-if="modalPlantillaVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Nueva Plantilla</h5><button class="btn-close" @click="modalPlantillaVisible = false"></button></div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label small fw-bold">Código</label><input type="text" class="form-control form-control-sm" v-model="plantillaForm.codigo"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Nombre</label><input type="text" class="form-control form-control-sm" v-model="plantillaForm.nombre"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Categoría</label><select class="form-select form-select-sm" v-model="plantillaForm.categoria"><option>General</option><option>Gastos</option><option>Ingresos</option></select></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalPlantillaVisible = false">Cancelar</button>
            <button class="btn btn-primary btn-sm" @click="guardarPlantilla()">Guardar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Cierre / Reapertura -->
    <div v-if="modalCierreVisible" class="modal d-block" style="background:rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header" :class="cierreForm.tipoAccion === 'Reapertura' ? 'bg-danger text-white' : 'bg-primary text-white'">
            <h5 class="modal-title">{{ cierreForm.tipoAccion }} de Periodo</h5>
            <button class="btn-close btn-close-white" @click="modalCierreVisible = false"></button>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning"><strong>⚠️ Atención:</strong> Esta acción es irreversible sin autorización.</div>
            <div class="mb-2"><label class="form-label small fw-bold">Periodo</label><input type="text" class="form-control form-control-sm" v-model="cierreForm.periodo" placeholder="Ej: Noviembre 2025"></div>
            <div class="mb-2"><label class="form-label small fw-bold">Comentario</label><textarea class="form-control form-control-sm" v-model="cierreForm.comentario" rows="2"></textarea></div>
            <div class="mb-2"><label class="form-label small fw-bold">Código de Autorización</label><input type="password" class="form-control form-control-sm" v-model="cierreForm.autorizacion"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="modalCierreVisible = false">Cancelar</button>
            <button class="btn btn-danger btn-sm" @click="ejecutarCierre()">Ejecutar</button>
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

// --- Formateo de moneda ---
const fmt = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

// --- Menú ---
const menuEstructura = [
  {
    titulo: 'Catálogos', icono: 'cilBook', id: 'catalogos',
    items: [
      { id: 'plan-cuentas', nombre: 'Plan de Cuentas' },
      { id: 'tipos-cuentas', nombre: 'Tipos de Cuentas' },
      { id: 'centros-costo', nombre: 'Centros de Costo' },
      { id: 'sucursales', nombre: 'Sucursales / U. Negocio' },
      { id: 'monedas', nombre: 'Monedas y Tasas' }
    ]
  },
  {
    titulo: 'Operaciones', icono: 'cilMoney', id: 'operaciones',
    items: [
      { id: 'asientos-manuales', nombre: 'Asientos Manuales' },
      { id: 'asientos-recurrentes', nombre: 'Asientos Recurrentes' },
      { id: 'importacion', nombre: 'Importación (Excel/CSV)' },
      { id: 'plantillas', nombre: 'Plantillas de Asientos' }
    ]
  },
  {
    titulo: 'Cierre Contable', icono: 'cilLockLocked', id: 'cierre',
    items: [
      { id: 'cierre-mensual', nombre: 'Cierre Mensual' },
      { id: 'cierre-anual', nombre: 'Cierre Anual' },
      { id: 'reapertura', nombre: 'Reapertura de Periodos' },
      { id: 'estados-periodo', nombre: 'Estados de Periodo' }
    ]
  },
  {
    titulo: 'Consultas y Reportes', icono: 'cilChartLine', id: 'reportes',
    items: [
      { id: 'libro-diario', nombre: 'Libro Diario' },
      { id: 'libro-mayor', nombre: 'Libro Mayor' },
      { id: 'balance-comprobacion', nombre: 'Balance Comprobación' },
      { id: 'estado-resultados', nombre: 'Estado de Resultados (PyG)' },
      { id: 'balance-general', nombre: 'Balance General' },
      { id: 'flujo-efectivo', nombre: 'Flujo de Efectivo' },
      { id: 'movimientos-cuenta', nombre: 'Movimientos por Cuenta' }
    ]
  }
]

// --- Estado ---
const vistaActual = ref('dashboard')
const tituloVista = ref('Resumen General')
const openSection = ref('catalogos')
const showAll = ref(false)

// --- KPIs ---
const totalActivos = ref(145200.00)
const totalPasivos = ref(42850.50)
const patrimonioNeto = computed(() => totalActivos.value - totalPasivos.value)

// --- Modales ---
const liveModalVisible = ref(false)
const modalCuentaVisible = ref(false)
const modalTipoCuentaVisible = ref(false)
const modalCentroCostoVisible = ref(false)
const modalSucursalVisible = ref(false)
const modalMonedaVisible = ref(false)
const modalRecurrenteVisible = ref(false)
const modalImportacionVisible = ref(false)
const modalPlantillaVisible = ref(false)
const modalCierreVisible = ref(false)

// --- Formularios ---
const today = new Date().toISOString().substring(0, 10)
const asientoForm = reactive({ fecha: today, desc: '', cuenta: '', tipo: 'debito', monto: 0 })
const cuentaForm = reactive({ codigo: '', nombre: '', tipo: 'Detalle', nivel: 4 })
const tipoCuentaForm = reactive({ codigo: '', nombre: '', naturaleza: 'Deudora (Saldo Deudor)', descripcion: '' })
const centroCostoForm = reactive({ codigo: '', nombre: '', categoria: 'Administrativo', responsable: '', presupuesto: 0 })
const sucursalForm = reactive({ codigo: '', nombre: '', ciudad: 'Guayaquil', direccion: '', telefono: '', responsable: '' })
const monedaForm = reactive({ codigo: '', nombre: '', simbolo: '$', tasa: 1.0000 })
const recurrenteForm = reactive({ nombre: '', frecuencia: 'Mensual', diaEjecucion: 1, monto: 0 })
const importForm = reactive({ tipoCarga: 'Asientos', archivo: '', descripcion: '' })
const plantillaForm = reactive({ codigo: '', nombre: '', categoria: 'General' })
const cierreForm = reactive({ periodo: '', tipoAccion: 'Cierre', comentario: '', autorizacion: '' })

// --- Datos Mock ---
const asientos = ref([
  { fecha: '29/11/2025', codigo: 'AS-688572', desc: 'Ingresos Ventas Online', cuenta: 'Bancos', debito: 1000, credito: 0, estado: 'Posteado' },
  { fecha: '28/11/2025', codigo: 'AS-001024', desc: 'Pago a proveedores', cuenta: 'Bancos', debito: 0, credito: 1500.00, estado: 'Posteado' },
  { fecha: '28/11/2025', codigo: 'AS-001025', desc: 'Venta Servicios', cuenta: 'Ingresos', debito: 2350.50, credito: 0, estado: 'Posteado' }
])

const listaVisible = computed(() => showAll.value ? asientos.value : asientos.value.slice(0, 5))

const planCuentas = ref([
  { codigo: '1', nombre: 'ACTIVOS', tipo: 'Grupo', nivel: 1 },
  { codigo: '1.1', nombre: 'ACTIVO CORRIENTE', tipo: 'Grupo', nivel: 2 },
  { codigo: '1.1.01', nombre: 'Efectivo y Equivalentes', tipo: 'SubGrupo', nivel: 3 },
  { codigo: '1.1.01.01', nombre: 'Caja General', tipo: 'Detalle', nivel: 4 }
])

const tiposCuentas = ref([
  { codigo: 'A', nombre: 'ACTIVOS', naturaleza: 'Deudora (Saldo Deudor)', descripcion: 'Recursos controlados' },
  { codigo: 'P', nombre: 'PASIVOS', naturaleza: 'Acreedora (Saldo Acreedor)', descripcion: 'Obligaciones' }
])

const centrosCosto = ref([
  { codigo: 'CC-100', nombre: 'Administración Central', categoria: 'Administrativo', responsable: 'Carlos Perez', presupuesto: 50000.00, estado: 'Activo' },
  { codigo: 'CC-200', nombre: 'Ventas y Marketing', categoria: 'Comercial', responsable: 'Ana Lopez', presupuesto: 25000.00, estado: 'Activo' }
])

const sucursales = ref([
  { codigo: 'SUC-01', nombre: 'Matriz Guayaquil', ciudad: 'Guayaquil', direccion: 'Av. 9 de Octubre', telefono: '(04) 255-5555', responsable: 'Ing. Juan Perez', estado: 'Activo' },
  { codigo: 'SUC-02', nombre: 'Agencia Quito Norte', ciudad: 'Quito', direccion: 'Av. Amazonas', telefono: '(02) 222-2222', responsable: 'Lic. Maria Torres', estado: 'Activo' }
])

const monedas = ref([
  { codigo: 'USD', nombre: 'Dólar Estadounidense', simbolo: '$', tasa: 1.0000, esBase: true, estado: 'Activo' },
  { codigo: 'EUR', nombre: 'Euro', simbolo: '€', tasa: 0.9542, esBase: false, estado: 'Activo' }
])

const asientosRecurrentes = ref([
  { nombre: 'Alquiler Oficinas Centrales', frecuencia: 'Mensual', diaEjecucion: 5, proximaFecha: '2025-12-05', monto: 1500.00, estado: 'Activo' },
  { nombre: 'Depreciación Maquinaria', frecuencia: 'Mensual', diaEjecucion: 28, proximaFecha: '2025-12-28', monto: 350.50, estado: 'Activo' }
])

const historialImportaciones = ref([
  { fecha: '2025-11-28', archivo: 'Data.xlsx', tipo: 'Asientos', registros: 1250, usuario: 'Admin', estado: 'Completado' },
  { fecha: '2025-11-25', archivo: 'Proveedores.csv', tipo: 'Catálogo', registros: 45, usuario: 'J. Perez', estado: 'Error Parcial' }
])

const plantillasAsientos = ref([
  { codigo: 'PLT-001', nombre: 'Compra Suministros', categoria: 'Gastos', items: 3, estado: 'Activo' }
])

const periodosContables = ref([
  { mes: 'Noviembre 2025', inicio: '2025-11-01', fin: '2025-11-30', estado: 'Abierto', cierre: '-' },
  { mes: 'Octubre 2025', inicio: '2025-10-01', fin: '2025-10-31', estado: 'Cerrado', cierre: '02/11/2025' }
])

const reaperturas = ref([
  { periodo: 'Septiembre 2025', fecha: '2025-10-15', usuario: 'Contador', motivo: 'Ajuste fiscal', estado: 'Aprobado' }
])

const reporteDiario = ref([
  { fecha: '28/11/2025', codigo: 'AS-001', cuenta: '1.1.01.01 Caja', desc: 'Ventas del día', debe: 500.00, haber: 0 },
  { fecha: '28/11/2025', codigo: 'AS-001', cuenta: '4.1.01.01 Ventas', desc: 'Ventas del día', debe: 0, haber: 500.00 }
])

const reporteMayor = ref([
  { cuenta: '1.1.01.01 Caja General', saldoAnt: 1500.00, debitos: 500.00, creditos: 200.00, saldoAct: 1800.00 },
  { cuenta: '1.1.01.02 Bancos Nacionales', saldoAnt: 12000.00, debitos: 15000.00, creditos: 8000.00, saldoAct: 19000.00 }
])

const reporteBalanceComprobacion = ref([
  { cuenta: '1 ACTIVOS', sInicial: 100000, debito: 20000, credito: 15000, sFinal: 105000 },
  { cuenta: '2 PASIVOS', sInicial: 40000, debito: 10000, credito: 12000, sFinal: 42000 }
])

const reporteEstadoResultados = ref([
  { rubro: 'INGRESOS OPERATIVOS', valor: 85000.00, tipo: 'Titulo' },
  { rubro: 'Ventas Netas', valor: 85000.00, tipo: 'Detalle' },
  { rubro: 'UTILIDAD OPERATIVA', valor: 23000.00, tipo: 'Total' }
])

const reporteBalanceGeneral = ref([
  { rubro: 'TOTAL ACTIVOS', valor: 145200.00, nivel: 1 },
  { rubro: 'Activos Corrientes', valor: 45200.00, nivel: 2 }
])

const reporteFlujo = ref([
  { actividad: 'ACTIVIDADES DE OPERACIÓN', valor: 15000.00, esTotal: false },
  { actividad: 'FLUJO NETO', valor: 10000.00, esTotal: true }
])

const reporteMovimientosCuenta = ref([
  { fecha: '01/11/2025', referencia: 'AS-001', glosa: 'Apertura', debito: 5000, credito: 0, saldo: 5000 },
  { fecha: '05/11/2025', referencia: 'EG-045', glosa: 'Pago luz', debito: 0, credito: 150, saldo: 4850 }
])

// --- Métodos ---
function seleccionarVista(item: { id: string; nombre: string }) {
  vistaActual.value = item.id
  tituloVista.value = item.nombre
}

function volverDashboard() {
  vistaActual.value = 'dashboard'
  tituloVista.value = 'Resumen General'
}

function toggleSection(id: string) {
  openSection.value = openSection.value === id ? '' : id
}

function toggleModalCierre(tipo: string) {
  cierreForm.tipoAccion = tipo
  modalCierreVisible.value = true
}

function guardarAsiento() {
  const m = Number(asientoForm.monto)
  if (asientoForm.tipo === 'debito') totalActivos.value += m
  else totalPasivos.value += m
  asientos.value.unshift({
    fecha: asientoForm.fecha, codigo: 'AS-NEW', desc: asientoForm.desc,
    cuenta: asientoForm.cuenta, debito: asientoForm.tipo === 'debito' ? m : 0,
    credito: asientoForm.tipo !== 'debito' ? m : 0, estado: 'Posteado'
  })
  liveModalVisible.value = false
}

function guardarCuenta() {
  planCuentas.value.push({ ...cuentaForm })
  planCuentas.value.sort((a, b) => a.codigo.localeCompare(b.codigo))
  modalCuentaVisible.value = false
}

function guardarTipoCuenta() {
  tiposCuentas.value.push({ ...tipoCuentaForm })
  modalTipoCuentaVisible.value = false
}

function guardarCentroCosto() {
  centrosCosto.value.push({ ...centroCostoForm, estado: 'Activo' })
  modalCentroCostoVisible.value = false
}

function guardarSucursal() {
  sucursales.value.push({ ...sucursalForm, estado: 'Activo' })
  modalSucursalVisible.value = false
}

function guardarMoneda() {
  monedas.value.push({ ...monedaForm, esBase: false, estado: 'Activo' })
  modalMonedaVisible.value = false
}

function guardarRecurrente() {
  asientosRecurrentes.value.push({ ...recurrenteForm, proximaFecha: today, estado: 'Activo' })
  modalRecurrenteVisible.value = false
}

function guardarImportacion() {
  historialImportaciones.value.unshift({ fecha: today, archivo: importForm.archivo, tipo: importForm.tipoCarga, registros: 0, usuario: 'Admin', estado: 'Completado' })
  modalImportacionVisible.value = false
}

function guardarPlantilla() {
  plantillasAsientos.value.push({ ...plantillaForm, items: 0, estado: 'Activo' })
  modalPlantillaVisible.value = false
}

function ejecutarCierre() {
  alert(`${cierreForm.tipoAccion} ejecutado para: ${cierreForm.periodo}`)
  modalCierreVisible.value = false
}

function exportarPDF() {
  const doc = new jsPDF()
  doc.text(`Reporte: ${tituloVista.value}`, 14, 20)
  doc.text(`JBNetsys ERP - ${new Date().toLocaleDateString()}`, 14, 28)
  if (vistaActual.value === 'asientos-manuales') {
    autoTable(doc, {
      startY: 35,
      head: [['Fecha', 'Código', 'Descripción', 'Débito', 'Crédito']],
      body: asientos.value.map(x => [x.fecha, x.codigo, x.desc, fmt(x.debito), fmt(x.credito)])
    })
  }
  doc.save(`contab_${vistaActual.value}.pdf`)
}
</script>
