import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import Encabezado from '../../components/Encabezado/Encabezado'
import './ReporteDiario.css'

function moverDia(texto, dias) {
  const d = new Date(`${texto}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

function diaCompleto(texto) {
  const d = new Date(`${texto}T00:00:00Z`)
  const dia = d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return dia.charAt(0).toUpperCase() + dia.slice(1)
}

function horasYMinutos(minutos) {
  if (minutos === null || minutos === undefined) return '—'
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return `${h} h ${String(m).padStart(2, '0')} min`
}

function consultar(filtros) {
  const params = {}
  if (filtros.fecha) params.fecha = filtros.fecha
  if (filtros.departamento) params.departamento = filtros.departamento
  if (filtros.buscar.trim()) params.buscar = filtros.buscar.trim()

  return api.get('/reportes/diario', { params }).then((respuesta) => respuesta.data)
}

const mensajeDe = (e) => e.response?.data?.mensaje ?? 'No se pudo conectar con el servidor'

const ESTADOS = {
  presente: { texto: 'Presente', clase: 'text-bg-light border' },
  incompleta: { texto: 'Marcación incompleta', clase: 'text-bg-danger-subtle text-danger-emphasis' },
  sin_marcacion: { texto: 'Sin marcación', clase: 'text-bg-danger' },
  vacaciones: { texto: 'Vacaciones', clase: 'rd-estado--vacaciones' },
  permiso: { texto: 'Permiso aprobado', clase: 'rd-estado--permiso' },
  feriado: { texto: 'Feriado', clase: 'rd-estado--dia' },
  fin_semana: { texto: 'Fin de semana', clase: 'rd-estado--dia' },
}

export default function ReporteDiario() {
  const [fecha, setFecha] = useState('')
  const [departamento, setDepartamento] = useState('')
  const [buscar, setBuscar] = useState('')
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // la primera carga deja que el servidor escoja la fecha de la última marcación importada
  useEffect(() => {
    consultar({ fecha: '', departamento: '', buscar: '' })
      .then((respuesta) => {
        setDatos(respuesta)
        setFecha(respuesta.fecha)
      })
      .catch((e) => setError(mensajeDe(e)))
      .finally(() => setCargando(false))
  }, [])

  function pedir(filtros) {
    setCargando(true)
    setError('')
    consultar(filtros)
      .then((respuesta) => {
        setDatos(respuesta)
        setFecha(respuesta.fecha)
      })
      .catch((e) => {
        setDatos(null)
        setError(mensajeDe(e))
      })
      .finally(() => setCargando(false))
  }

  function aplicar(e) {
    e.preventDefault()
    if (fecha) pedir({ fecha, departamento, buscar })
  }

  function limpiar() {
    setDepartamento('')
    setBuscar('')
    pedir({ fecha: '', departamento: '', buscar: '' })
  }

  function irA(nueva) {
    setFecha(nueva)
    pedir({ fecha: nueva, departamento, buscar })
  }

  const ultima = datos?.ultimaFecha ?? ''
  const resumen = datos?.resumen ?? { conMarcacion: 0, justificadas: 0, sinMarcacion: 0, incompletas: 0 }
  const filas = datos?.filas ?? []
  const sinDatos = datos && !datos.hayMarcaciones
  const puedeAvanzar = Boolean(fecha) && (!ultima || fecha < ultima)

  return (
    <>
      <Encabezado titulo="Reporte diario" subtitulo={fecha ? diaCompleto(fecha) : 'Asistencia por empleado'} />
      <section className="app__contenido">
        <form className="card panel-tarjeta mb-3 rd-filtros" onSubmit={aplicar}>
          <div className="card-body p-4">
            <div className="row g-3 align-items-end">
              <div className="col-12 col-md-4">
                <label htmlFor="rd-fecha" className="form-label fw-semibold small">
                  Fecha
                </label>
                <div className="rd-fecha">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    aria-label="Día anterior"
                    disabled={!fecha || cargando}
                    onClick={() => irA(moverDia(fecha, -1))}
                  >
                    ‹
                  </button>
                  <input
                    id="rd-fecha"
                    type="date"
                    className="form-control"
                    value={fecha}
                    max={ultima || undefined}
                    onChange={(e) => setFecha(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    aria-label="Día siguiente"
                    disabled={!puedeAvanzar || cargando}
                    onClick={() => irA(moverDia(fecha, 1))}
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="col-12 col-md-3">
                <label htmlFor="rd-departamento" className="form-label fw-semibold small">
                  Departamento
                </label>
                <select
                  id="rd-departamento"
                  className="form-select"
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                >
                  <option value="">Todos los departamentos</option>
                  {(datos?.departamentos ?? []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-2">
                <label htmlFor="rd-buscar" className="form-label fw-semibold small">
                  Colaborador
                </label>
                <input
                  id="rd-buscar"
                  type="search"
                  className="form-control"
                  placeholder="Código o nombre"
                  value={buscar}
                  onChange={(e) => setBuscar(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-3 d-flex gap-2">
                <button type="button" className="btn btn-outline-primary" onClick={limpiar}>
                  Limpiar
                </button>
                <button type="submit" className="btn btn-primary" disabled={!fecha || cargando}>
                  Aplicar filtros
                </button>
              </div>
            </div>
          </div>
        </form>

        <div className="row g-3 mb-3">
          <Tarjeta titulo="Con marcación" valor={resumen.conMarcacion} color="success" />
          <Tarjeta titulo="Justificadas" valor={resumen.justificadas} color="primary" />
          <Tarjeta titulo="Sin marcación (posible falta)" valor={resumen.sinMarcacion} color="danger" />
          <Tarjeta titulo="Marcaciones incompletas" valor={resumen.incompletas} color="warning" />
        </div>

        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <h2 className="h5 fw-bold mb-3">Asistencia del día</h2>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="small text-secondary text-uppercase">
                    <th>Colaborador</th>
                    <th>Departamento</th>
                    <th>Entrada</th>
                    <th>Salida</th>
                    <th>Horas trabajadas</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {cargando && (
                    <tr>
                      <td colSpan={6} className="text-center text-secondary py-4">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {!cargando && !error && sinDatos && (
                    <tr>
                      <td colSpan={6} className="text-center text-secondary py-4">
                        {ultima
                          ? 'No hay marcaciones importadas para esta fecha.'
                          : 'Aún no hay marcaciones importadas.'}
                        {ultima && (
                          <div className="mt-2">
                            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => irA(ultima)}>
                              Ir a la última fecha cargada
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                  {!cargando && !error && !sinDatos && filas.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center text-secondary py-4">
                        Ningún colaborador coincide con los filtros.
                      </td>
                    </tr>
                  )}
                  {!cargando &&
                    !sinDatos &&
                    filas.map((f) => {
                      const estado = ESTADOS[f.estado]
                      return (
                        <tr key={f.empleadoId}>
                          <td className="fw-semibold">
                            {f.nombres}
                            <div className="text-secondary small fw-normal">Código {f.codigo}</div>
                          </td>
                          <td>{f.departamento ?? '—'}</td>
                          <td>{f.entrada ?? '—'}</td>
                          <td>{f.salida ?? (f.estado === 'incompleta' ? 'sin salida' : '—')}</td>
                          <td>{horasYMinutos(f.minutosTrabajados)}</td>
                          <td>
                            <span className={`badge rounded-pill ${estado.clase}`} title={f.detalle ?? undefined}>
                              {estado.texto}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function Tarjeta({ titulo, valor, color }) {
  return (
    <div className="col-12 col-sm-6 col-lg-3">
      <div className="card panel-tarjeta h-100">
        <div className="card-body">
          <div className={`bg-${color} rounded mb-2`} style={{ width: 28, height: 4 }} />
          <div className="text-secondary small">{titulo}</div>
          <div className="fs-2 fw-bold">{valor}</div>
        </div>
      </div>
    </div>
  )
}