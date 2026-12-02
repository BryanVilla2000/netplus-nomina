import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import Encabezado from '../../components/Encabezado/Encabezado'
import './ReporteEmpleados.css'

const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const dia = (texto) =>
  new Date(`${texto}T00:00:00Z`)
    .toLocaleDateString('es-EC', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .replace(/\./g, '')

const horas = (minutos) => {
  if (minutos === null || minutos === undefined) return '—'
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return `${h} h ${String(m).padStart(2, '0')} min`
}

const ESTADOS = {
  completa: 'Completa',
  parcial: 'Solo 2 marcaciones',
  incompleta: 'Incompleta',
}

const mensajeDe = (error) =>
  error.response?.data?.mensaje ?? 'No se pudo conectar con el servidor'

export default function ReporteEmpleados() {
  const [empleados, setEmpleados] = useState(null)
  const [errorLista, setErrorLista] = useState('')
  const [buscar, setBuscar] = useState('')
  const [elegido, setElegido] = useState(null)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [pagina, setPagina] = useState(1)
  const [resultado, setResultado] = useState(null)
  const [errorDetalle, setErrorDetalle] = useState({ clave: '', texto: '' })

  useEffect(() => {
    let activo = true
    api
      .get('/reportes/empleados')
      .then((r) => {
        if (activo) setEmpleados(r.data.empleados)
      })
      .catch(() => {
        if (activo) setErrorLista('No se pudo cargar la lista de colaboradores')
      })
    return () => {
      activo = false
    }
  }, [])

  const clave = elegido ? `${elegido}|${desde}|${hasta}|${pagina}` : ''

  useEffect(() => {
    if (!elegido) return undefined
    let activo = true
    const params = { pagina }
    if (desde) params.desde = desde
    if (hasta) params.hasta = hasta
    api
      .get(`/reportes/empleados/${elegido}/marcaciones`, { params })
      .then((r) => {
        if (activo) setResultado({ clave, ...r.data })
      })
      .catch((e) => {
        if (activo) setErrorDetalle({ clave, texto: mensajeDe(e) })
      })
    return () => {
      activo = false
    }
  }, [elegido, desde, hasta, pagina, clave])

  const texto = sinTildes(buscar.trim())
  const lista = (empleados ?? []).filter(
    (e) => !texto || sinTildes(`${e.nombre} ${e.codigo} ${e.departamento ?? ''}`).includes(texto)
  )

  const vigente = resultado?.clave === clave ? resultado : null
  const cargando = elegido && !vigente && errorDetalle.clave !== clave
  const errorActual = errorDetalle.clave === clave ? errorDetalle.texto : ''

  function elegir(id) {
    setElegido(id)
    setDesde('')
    setHasta('')
    setPagina(1)
  }

  function cambiarFiltro(poner) {
    return (e) => {
      poner(e.target.value)
      setPagina(1)
    }
  }

  const seleccionado = (empleados ?? []).find((e) => e.id === elegido)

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
                        <h2 className="re-titulo">{vigente?.empleado.nombre ?? seleccionado?.nombre}</h2>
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
                          <input className="form-control form-control-sm" type="date" value={desde} onChange={cambiarFiltro(setDesde)} />
                        </label>
                        <label>
                          <span>Hasta</span>
                          <input className="form-control form-control-sm" type="date" value={hasta} onChange={cambiarFiltro(setHasta)} />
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
                              <td colSpan={4} className="re-vacio">Cargando...</td>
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
                              <td className="re-fecha">{dia(d.fecha)}</td>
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
                              <td>{horas(d.minutosTrabajados)}</td>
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