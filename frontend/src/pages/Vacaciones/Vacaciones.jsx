import Encabezado from '../../components/Encabezado/Encabezado'
import useVacaciones, { FILTROS_VACACIONES, VACACIONES_VACIO } from '../../hooks/useVacaciones'
import './Vacaciones.css'

export default function Vacaciones() {
  const { datos, error, setElegido, busqueda, setBusqueda, cuantas, filtro, texto, visibles, dia } =
    useVacaciones()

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
                {FILTROS_VACACIONES.map((filtroItem) => (
                  <button
                    key={filtroItem.clave}
                    type="button"
                    role="tab"
                    aria-selected={filtro === filtroItem.clave}
                    className={`va-filtro ${filtro === filtroItem.clave ? 'activo' : ''}`}
                    onClick={() => setElegido(filtroItem.clave)}
                  >
                    {filtroItem.etiqueta}
                    <span className="va-cuenta">{cuantas(filtroItem.clave)}</span>
                  </button>
                ))}
              </div>
              <input
                className="form-control va-buscar"
                type="search"
                placeholder="Buscar colaborador"
                aria-label="Buscar colaborador"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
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
                        {texto ? 'Ningún resultado para esa búsqueda.' : VACACIONES_VACIO[filtro]}
                      </td>
                    </tr>
                  )}
                  {visibles.map((vacacion) => (
                    <tr key={vacacion.id}>
                      <td className="va-nombre">{vacacion.empleado}</td>
                      <td>{vacacion.departamento ?? '—'}</td>
                      <td>{dia(vacacion.fechaInicio)}</td>
                      <td>{dia(vacacion.fechaFin)}</td>
                      <td className="text-end">{vacacion.dias}</td>
                      <td>
                        <span className={`va-chip ${vacacion.situacion}`}>
                          {
                            FILTROS_VACACIONES.find((item) => item.clave === vacacion.situacion)
                              .etiqueta
                          }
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
