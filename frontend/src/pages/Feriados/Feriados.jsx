 import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import Encabezado from '../../components/Encabezado/Encabezado'
import './Feriados.css'

const pedir = () => api.get('/feriados').then((r) => r.data.feriados)

const mensajeDe = (error) =>
  error.response?.data?.mensaje ?? 'No se pudo completar la acción. Inténtalo de nuevo.'

const anioDe = (feriado) => Number(feriado.fechaEfectiva.slice(0, 4))

const diaLargo = (texto) =>
  new Date(`${texto}T00:00:00Z`)
    .toLocaleDateString('es-EC', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .replace(/\./g, '')

const NUEVO = { nombre: '', fechaOriginal: '', fechaTrasladada: '', activo: true }

export default function Feriados() {
  const [feriados, setFeriados] = useState(null)
  const [errorCarga, setErrorCarga] = useState('')
  const [anioActual] = useState(() => new Date().getFullYear())
  const [anio, setAnio] = useState(anioActual)
  const [formulario, setFormulario] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorFormulario, setErrorFormulario] = useState('')
  const [porEliminar, setPorEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [errorEliminar, setErrorEliminar] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    let activo = true
    pedir()
      .then((datos) => {
        if (activo) setFeriados(datos)
      })
      .catch(() => {
        if (activo) setErrorCarga('No se pudieron cargar los feriados')
      })
    return () => {
      activo = false
    }
  }, [])

  const anios = [...new Set([anioActual, ...(feriados ?? []).map(anioDe)])].sort()
  const visibles = (feriados ?? []).filter((f) => anioDe(f) === anio)

  function abrirNuevo() {
    setErrorFormulario('')
    setFormulario(NUEVO)
  }

  function abrirEdicion(feriado) {
    setErrorFormulario('')
    setFormulario({
      id: feriado.id,
      nombre: feriado.nombre,
      fechaOriginal: feriado.fechaOriginal,
      fechaTrasladada: feriado.fechaTrasladada ?? '',
      activo: feriado.activo,
    })
  }

  async function guardar(datos) {
    setGuardando(true)
    setErrorFormulario('')
    try {
      const { id, ...cuerpo } = datos
      if (id) await api.put(`/feriados/${id}`, cuerpo)
      else await api.post('/feriados', cuerpo)
      setFeriados(await pedir())
      setAnio(Number((cuerpo.fechaTrasladada || cuerpo.fechaOriginal).slice(0, 4)))
      setFormulario(null)
      setAviso(id ? 'Feriado actualizado' : 'Feriado agregado')
    } catch (error) {
      setErrorFormulario(mensajeDe(error))
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar() {
    setEliminando(true)
    setErrorEliminar('')
    try {
      await api.delete(`/feriados/${porEliminar.id}`)
      setFeriados(await pedir())
      setPorEliminar(null)
      setAviso('Feriado eliminado')
    } catch (error) {
      setErrorEliminar(mensajeDe(error))
    } finally {
      setEliminando(false)
    }
  }

  return (
    <>
      <Encabezado
        titulo="Feriados"
        subtitulo="Días no laborables que no se cuentan como falta"
      >
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          Agregar feriado
        </button>
      </Encabezado>

      <section className="app__contenido">
        {aviso && (
          <div className="alert alert-success d-flex justify-content-between align-items-center" role="status">
            <span>{aviso}</span>
            <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={() => setAviso('')} />
          </div>
        )}

        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <div className="fe-barra">
              <div>
                <h2 className="fe-titulo">Calendario de feriados</h2>
                <p className="fe-ayuda">
                  Están cargados los feriados nacionales de 2026 y 2027. Si tu ciudad tiene un feriado
                  local, agrégalo aquí.
                </p>
              </div>
              <label className="fe-anio">
                <span>Año</span>
                <select
                  className="form-select"
                  value={anio}
                  onChange={(e) => setAnio(Number(e.target.value))}
                >
                  {anios.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {errorCarga && (
              <div className="alert alert-danger" role="alert">
                {errorCarga}
              </div>
            )}

            <div className="table-responsive">
              <table className="table align-middle fe-tabla">
                <thead>
                  <tr>
                    <th>Feriado</th>
                    <th>Fecha oficial</th>
                    <th>Se traslada a</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {feriados === null && !errorCarga && (
                    <tr>
                      <td colSpan={5} className="fe-vacio">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {feriados && visibles.length === 0 && (
                    <tr>
                      <td colSpan={5} className="fe-vacio">
                        No hay feriados registrados en {anio}. Usa «Agregar feriado» para crear uno.
                      </td>
                    </tr>
                  )}
                  {visibles.map((f) => (
                    <tr key={f.id}>
                      <td className="fe-nombre">{f.nombre}</td>
                      <td>{diaLargo(f.fechaOriginal)}</td>
                      <td>{f.fechaTrasladada ? <strong>{diaLargo(f.fechaTrasladada)}</strong> : '—'}</td>
                      <td>
                        <span className={`fe-chip ${f.activo ? 'ok' : 'apagado'}`}>
                          {f.activo ? 'Se aplica' : 'No se aplica'}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-2"
                          aria-label={`Editar ${f.nombre}`}
                          onClick={() => abrirEdicion(f)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          aria-label={`Eliminar ${f.nombre}`}
                          onClick={() => {
                            setErrorEliminar('')
                            setPorEliminar(f)
                          }}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {formulario && (
        <FormularioFeriado
          key={formulario.id ?? 'nuevo'}
          inicial={formulario}
          guardando={guardando}
          error={errorFormulario}
          alCerrar={() => setFormulario(null)}
          alGuardar={guardar}
        />
      )}

      {porEliminar && (
        <ConfirmarEliminar
          feriado={porEliminar}
          eliminando={eliminando}
          error={errorEliminar}
          alCerrar={() => setPorEliminar(null)}
          alConfirmar={eliminar}
        />
      )}
    </>
  )
}

function useCerrarConEscape(alCerrar) {
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key === 'Escape') alCerrar()
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [alCerrar])
}

function FormularioFeriado({ inicial, guardando, error, alCerrar, alGuardar }) {
  const [datos, setDatos] = useState(inicial)
  const [faltante, setFaltante] = useState('')
  useCerrarConEscape(alCerrar)

  const cambiar = (campo) => (e) => {
    setFaltante('')
    setDatos({ ...datos, [campo]: e.target.value })
  }

  function enviar(e) {
    e.preventDefault()
    if (!datos.nombre.trim()) return setFaltante('Escribe el nombre del feriado')
    if (!datos.fechaOriginal) return setFaltante('Elige la fecha oficial del feriado')
    alGuardar(datos)
  }

  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="titulo-feriado" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={enviar} noValidate>
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="titulo-feriado">
                {inicial.id ? 'Editar feriado' : 'Agregar feriado'}
              </h2>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={alCerrar} />
            </div>

            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label" htmlFor="fe-nombre">
                  Nombre
                </label>
                <input
                  id="fe-nombre"
                  className="form-control"
                  type="text"
                  maxLength={120}
                  value={datos.nombre}
                  onChange={cambiar('nombre')}
                  autoFocus
                />
              </div>

              <div className="row g-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label" htmlFor="fe-original">
                    Fecha oficial
                  </label>
                  <input
                    id="fe-original"
                    className="form-control"
                    type="date"
                    value={datos.fechaOriginal}
                    onChange={cambiar('fechaOriginal')}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label" htmlFor="fe-trasladada">
                    Se traslada a
                  </label>
                  <input
                    id="fe-trasladada"
                    className="form-control"
                    type="date"
                    value={datos.fechaTrasladada}
                    onChange={cambiar('fechaTrasladada')}
                  />
                </div>
              </div>
              <p className="fe-ayuda mt-2 mb-3">Deja «Se traslada a» vacío si el feriado no se mueve de día.</p>

              <div className="form-check">
                <input
                  id="fe-activo"
                  className="form-check-input"
                  type="checkbox"
                  checked={datos.activo}
                  onChange={(e) => setDatos({ ...datos, activo: e.target.checked })}
                />
                <label className="form-check-label" htmlFor="fe-activo">
                  Se aplica. Desmárcalo si la empresa trabaja ese día.
                </label>
              </div>

              {(faltante || error) && (
                <div className="alert alert-danger mt-3 mb-0" role="alert">
                  {faltante || error}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={alCerrar} disabled={guardando}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  )
}

function ConfirmarEliminar({ feriado, eliminando, error, alCerrar, alConfirmar }) {
  useCerrarConEscape(alCerrar)

  return (
    <>
      <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="titulo-eliminar" tabIndex={-1}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="titulo-eliminar">
                Eliminar feriado
              </h2>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={alCerrar} />
            </div>
            <div className="modal-body">
              <p className="mb-0">
                ¿Seguro que quieres eliminar «{feriado.nombre}»? Esta acción no se puede deshacer.
              </p>
              {error && (
                <div className="alert alert-danger mt-3 mb-0" role="alert">
                  {error}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={alCerrar} disabled={eliminando}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={alConfirmar} disabled={eliminando}>
                {eliminando ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  )
}