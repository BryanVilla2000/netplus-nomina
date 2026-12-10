import Encabezado from '../../components/Encabezado/Encabezado'
import useReporteEmpleados from '../../hooks/useReporteEmpleados'
import { diaCorto, horasYMinutos } from '../../utils/fechas'
import './ReporteEmpleados.css'

const ESTADOS = {
  completa: 'Completa',
  parcial: 'Solo 2 marcaciones',
  incompleta: 'Incompleta',
}

export default function ReporteEmpleados() {
  const {
    empleados,
    errorLista,
    buscar,
    setBuscar,
    elegido,
    desde,
    hasta,
    setPagina,
    lista,
    vigente,
    cargando,
    errorActual,
    seleccionado,
    elegir,
    cambiarFiltro,
    setDesde,
    setHasta,
  } = useReporteEmpleados()

  return (
    <>
      <Encabezado
        titulo="Marcaciones por empleado"
        subtitulo="Elige un colaborador para ver todas sus marcaciones registradas"
      />

      <section className="app__contenido">
        <div className="row g-3">
          <div className="col-12 col-lg-4 col-xl-3">
            <div className="card panel-tarjeta">
              <div className="card-body p-3">
                <input
                  className="form-control mb-3"
                  type="search"
                  placeholder="Buscar por nombre o ID"
                  aria-label="Buscar colaborador"
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
                {errorLista && (
                  <div className="alert alert-danger" role="alert">
                    {errorLista}
                  </div>
                )}
                {empleados === null && !errorLista && <p className="re-ayuda">Cargando...</p>}
                {empleados && lista.length === 0 && (
                  <p className="re-ayuda">Ningún colaborador coincide con la búsqueda.</p>
                )}
                <ul className="re-lista">
                  {lista.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        className={`re-empleado ${e.id === elegido ? 'activo' : ''}`}
                        aria-pressed={e.id === elegido}
                        onClick={() => elegir(e.id)}
                      >
                        <span className="re-nombre">{e.nombre}</span>
                        <span className="re-meta">
                          ID {e.codigo}
                          {e.departamento ? ` · ${e.departamento}` : ''}
                        </span>
                        <span className="re-meta">
                          {e.totalMarcaciones > 0
                            ? `${e.totalMarcaciones} marcaciones`
                            : 'Sin marcaciones'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8 col-xl-9">
            <div className="card panel-tarjeta">
              <div className="card-body p-4">
                {!elegido && (
                  <p className="re-ayuda mb-0">
                    Selecciona un colaborador de la lista para ver sus marcaciones.
                  </p>
                )}

                {elegido && (
                  <>
                    <div className="re-cabecera">
                      <div>
                        <h2 className="re-titulo">
                          {vigente?.empleado.nombre ?? seleccionado?.nombre}
                        </h2>
                        <p className="re-ayuda mb-0">
                          ID {vigente?.empleado.codigo ?? seleccionado?.codigo}
                          {(vigente?.empleado.departamento ?? seleccionado?.departamento)
                            ? ` · ${vigente?.empleado.departamento ?? seleccionado?.departamento}`
                            : ''}
                          {vigente &&
                            ` · ${vigente.resumen.totalMarcaciones} marcaciones en ${vigente.resumen.totalDias} días`}
                        </p>
                      </div>
                      <div className="re-filtros">
                        <label>
                          <span>Desde</span>
                          <input
                            className="form-control form-control-sm"
                            type="date"
                            value={desde}
                            onChange={cambiarFiltro(setDesde)}
                          />
                        </label>
                        <label>
                          <span>Hasta</span>
                          <input
                            className="form-control form-control-sm"
                            type="date"
                            value={hasta}
                            onChange={cambiarFiltro(setHasta)}
                          />
                        </label>
                        {(desde || hasta) && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => {
                              setDesde('')
                              setHasta('')
                              setPagina(1)
                            }}
                          >
                            Limpiar
                          </button>
                        )}
                      </div>
                    </div>

                    {errorActual && (
                      <div className="alert alert-danger" role="alert">
                        {errorActual}
                      </div>
                    )}

                    <div className="table-responsive">
                      <table className="table align-middle re-tabla">
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Marcaciones</th>
                            <th>Trabajado</th>
                            <th>Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cargando && (
                            <tr>
                              <td colSpan={4} className="re-vacio">
                                Cargando...
                              </td>
                            </tr>
                          )}
                          {vigente && vigente.dias.length === 0 && (
                            <tr>
                              <td colSpan={4} className="re-vacio">
                                {desde || hasta
                                  ? 'No hay marcaciones en ese rango de fechas.'
                                  : 'Este colaborador todavía no tiene marcaciones registradas.'}
                              </td>
                            </tr>
                          )}
                          {vigente?.dias.map((d) => (
                            <tr key={d.fecha}>
                              <td className="re-fecha">{diaCorto(d.fecha)}</td>
                              <td>
                                <div className="re-marcas">
                                  {d.marcaciones.map((m) => (
                                    <span
                                      key={`${m.hora}-${m.tipo}`}
                                      className={`re-marca ${m.tipo === 'Entrada' ? 'entrada' : 'salida'}`}
                                      title={m.fuente ?? ''}
                                    >
                                      {m.hora}
                                      <span className="re-tipo">{m.tipo}</span>
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td>{horasYMinutos(d.minutosTrabajados)}</td>
                              <td>
                                <span className={`re-estado ${d.estado}`}>{ESTADOS[d.estado]}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {vigente && vigente.paginacion.totalPaginas > 1 && (
                      <div className="re-paginas">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          disabled={vigente.paginacion.pagina <= 1}
                          onClick={() => setPagina(vigente.paginacion.pagina - 1)}
                        >
                          Anterior
                        </button>
                        <span>
                          Página {vigente.paginacion.pagina} de {vigente.paginacion.totalPaginas}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          disabled={vigente.paginacion.pagina >= vigente.paginacion.totalPaginas}
                          onClick={() => setPagina(vigente.paginacion.pagina + 1)}
                        >
                          Siguiente
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
