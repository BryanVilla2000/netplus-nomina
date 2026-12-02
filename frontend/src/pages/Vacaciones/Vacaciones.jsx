import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import Encabezado from '../../components/Encabezado/Encabezado'
import './Vacaciones.css'

const FILTROS = [
  { clave: 'en_curso', etiqueta: 'De vacaciones ahora' },
  { clave: 'proxima', etiqueta: 'Próximas' },
  { clave: 'pasada', etiqueta: 'Ya tomadas' },
]

const VACIO = {
  en_curso: 'Nadie está de vacaciones en este momento.',
  proxima: 'No hay vacaciones próximas aprobadas.',
  pasada: 'Todavía no hay vacaciones tomadas registradas.',
}

const sinTildes = (texto) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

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

export default function Vacaciones() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [elegido, setElegido] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    let activo = true
    api
      .get('/vacaciones')
      .then((r) => {
        if (activo) setDatos(r.data)
      })
      .catch(() => {
        if (activo) setError('No se pudieron cargar las vacaciones')
      })
    return () => {
      activo = false
    }
  }, [])

  const lista = datos?.vacaciones ?? []
  const cuantas = (clave) => lista.filter((v) => v.situacion === clave).length
  const porDefecto = FILTROS.find((f) => cuantas(f.clave) > 0)?.clave ?? 'en_curso'
  const filtro = elegido ?? porDefecto

  const texto = sinTildes(busqueda.trim())
  const visibles = lista
    .filter((v) => v.situacion === filtro)
    .filter((v) => !texto || sinTildes(`${v.empleado} ${v.departamento ?? ''}`).includes(texto))
    .sort((a, b) =>
      filtro === 'pasada'
        ? b.fechaInicio.localeCompare(a.fechaInicio)
        : a.fechaInicio.localeCompare(b.fechaInicio)
    )

  return (
    <>
      <Encabezado
        titulo="Vacaciones"
        subtitulo="Colaboradores con vacaciones aprobadas en el sistema de permisos"
      />

      <section className="app__contenido">
        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <div className="va-barra">
              <div className="va-filtros" role="tablist" aria-label="Estado de las vacaciones">
                {FILTROS.map((f) => (
                  <button
                    key={f.clave}
                    type="button"
                    role="tab"
                    aria-selected={filtro === f.clave}
                    className={`va-filtro ${filtro === f.clave ? 'activo' : ''}`}
                    onClick={() => setElegido(f.clave)}
                  >
                    {f.etiqueta}
                    <span className="va-cuenta">{cuantas(f.clave)}</span>
                  </button>
                ))}
              </div>
              <input
                className="form-control va-buscar"
                type="search"
                placeholder="Buscar colaborador"
                aria-label="Buscar colaborador"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <div className="table-responsive">
              <table className="table align-middle va-tabla">
                <thead>
                  <tr>
                    <th>Colaborador</th>
                    <th>Departamento</th>
                    <th>Desde</th>
                    <th>Hasta</th>
                    <th className="text-end">Días</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {datos === null && !error && (
                    <tr>
                      <td colSpan={6} className="va-vacio">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {datos && visibles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="va-vacio">
                        {texto ? 'Ningún resultado para esa búsqueda.' : VACIO[filtro]}
                      </td>
                    </tr>
                  )}
                  {visibles.map((v) => (
                    <tr key={v.id}>
                      <td className="va-nombre">{v.empleado}</td>
                      <td>{v.departamento ?? '—'}</td>
                      <td>{dia(v.fechaInicio)}</td>
                      <td>{dia(v.fechaFin)}</td>
                      <td className="text-end">{v.dias}</td>
                      <td>
                        <span className={`va-chip ${v.situacion}`}>
                          {FILTROS.find((f) => f.clave === v.situacion).etiqueta}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}