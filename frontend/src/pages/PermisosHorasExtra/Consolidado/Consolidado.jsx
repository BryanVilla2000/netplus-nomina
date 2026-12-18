import Encabezado from '../../../components/Encabezado/Encabezado'
import useConsolidado from '../../../hooks/useConsolidado'
import { rangoDeFechas } from '../../../utils/fechas'
import { horasTexto } from '../../../utils/formato'
import '../../Inicio/Inicio.css'
import './Consolidado.css'

const horas = (minutos) => (minutos ? horasTexto(minutos) : '—')

export default function Consolidado() {
  const {
    mes,
    setMes,
    opciones,
    cargando,
    hayDatos,
    periodo,
    total,
    visibles,
    totales,
    error,
    descargando,
    exportar,
    busqueda,
    setBusqueda,
    texto,
    soloObservaciones,
    setSoloObservaciones,
  } = useConsolidado()

  const subtitulo = periodo
    ? `Consolidado por colaborador del ${rangoDeFechas(periodo.desde, periodo.hasta)}`
    : 'Consolidado por colaborador del período de corte'

  return (
    <>
      <Encabezado titulo="Reporte por período" subtitulo={subtitulo}>
        <label className="in-periodo">
          <span>Período de corte</span>
          <select aria-label="Período de corte" value={mes} onChange={(e) => setMes(e.target.value)}>
            {opciones.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn btn-primary text-nowrap co-exportar"
          onClick={exportar}
          disabled={!hayDatos || descargando}
        >
          {descargando ? 'Generando…' : 'Exportar a Excel'}
        </button>
      </Encabezado>

      <section className="app__contenido">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {hayDatos && (
          <div className="co-resumen">
            <div className="co-dato">
              <span>Colaboradores</span>
              <b>{total}</b>
            </div>
            <div className="co-dato">
              <span>H. suplementarias</span>
              <b>{horas(totales.suplementarias)}</b>
            </div>
            <div className="co-dato">
              <span>H. extraordinarias</span>
              <b>{horas(totales.extraordinarias)}</b>
            </div>
            <div className="co-dato">
              <span>H. ausentismo aprobado</span>
              <b>{horas(totales.ausentismo)}</b>
            </div>
            <div className="co-dato">
              <span>Días de vacaciones</span>
              <b>{totales.vacaciones}</b>
            </div>
            <div className={`co-dato ${totales.faltas ? 'alerta' : ''}`}>
              <span>Días a descontar</span>
              <b>{totales.faltas}</b>
            </div>
          </div>
        )}

        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <div className="co-barra">
              <label className="co-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={soloObservaciones}
                  onChange={(e) => setSoloObservaciones(e.target.checked)}
                />
                Solo con observaciones ({totales.conObservaciones})
              </label>
              <input
                className="form-control co-buscar"
                type="search"
                placeholder="Buscar por ID, nombre o departamento"
                aria-label="Buscar colaborador"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table align-middle co-tabla">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Colaborador</th>
                    <th>Departamento</th>
                    <th>Cargo</th>
                    <th className="text-end">H. suplementarias</th>
                    <th className="text-end">H. extras</th>
                    <th className="text-end">H. ausentismo</th>
                    <th className="text-end">Días vacaciones</th>
                    <th>Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  {cargando && (
                    <tr>
                      <td colSpan={9} className="co-vacio">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {hayDatos && visibles.length === 0 && (
                    <tr>
                      <td colSpan={9} className="co-vacio">
                        {texto || soloObservaciones
                          ? 'Ningún colaborador coincide con el filtro.'
                          : 'No hay colaboradores registrados. Importa las marcaciones primero.'}
                      </td>
                    </tr>
                  )}
                  {visibles.map((f) => (
                    <tr key={f.empleadoId}>
                      <td>{f.codigo}</td>
                      <td className="co-nombre">{[f.nombres, f.apellidos].filter(Boolean).join(' ')}</td>
                      <td>{f.departamento ?? '—'}</td>
                      <td>{f.cargo ?? '—'}</td>
                      <td className="text-end">{horas(f.suplementariasMinutos)}</td>
                      <td className="text-end">{horas(f.extraordinariasMinutos)}</td>
                      <td className="text-end">{horas(f.ausentismoMinutos)}</td>
                      <td className="text-end">{f.diasVacaciones || '—'}</td>
                      <td className={f.observaciones ? 'co-obs' : ''}>{f.observaciones || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="co-nota">
              Horas en horas y minutos. Solo se suman las horas extra y los permisos aprobados; los permisos
              pendientes o rechazados y las faltas salen en Observaciones.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
