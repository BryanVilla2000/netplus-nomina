import Encabezado from '../../components/Encabezado/Encabezado'
import useSolicitudes, { ESTADOS, PESTANAS } from '../../hooks/useSolicitudes'
import { diaSinAnio, horasCortas } from '../../utils/fechas'
import './Solicitudes.css'

const etiquetaEstado = (clave) => ESTADOS.find((e) => e.clave === clave)?.etiqueta ?? clave

function Estado({ valor }) {
  return <span className={`so-chip ${valor}`}>{etiquetaEstado(valor)}</span>
}

function Colaborador({ fila }) {
  return (
    <td>
      <div className="so-nombre">{fila.empleado}</div>
      <div className="so-detalle">
        ID {fila.codigo}
        {fila.departamento && ` · ${fila.departamento}`}
      </div>
    </td>
  )
}

const horario = (inicio, fin) => (inicio && fin ? `${inicio}–${fin}` : 'Todo el día')

const diasEntre = (inicio, fin) =>
  Math.round((Date.parse(`${fin}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / 86400000) + 1

function FilaPermiso({ fila }) {
  const unDia = fila.fechaInicio === fila.fechaFin
  const dias = diasEntre(fila.fechaInicio, fila.fechaFin)

  return (
    <tr>
      <Colaborador fila={fila} />
      <td className="so-tipo">{fila.tipo}</td>
      <td>{unDia ? diaSinAnio(fila.fechaInicio) : `${diaSinAnio(fila.fechaInicio)} al ${diaSinAnio(fila.fechaFin)}`}</td>
      <td>{unDia ? horario(fila.horaInicio, fila.horaFin) : 'Todo el día'}</td>
      <td className="text-end">{unDia && fila.minutos ? horasCortas(fila.minutos) : `${dias} ${dias === 1 ? 'día' : 'días'}`}</td>
      <td>
        <Estado valor={fila.estado} />
      </td>
    </tr>
  )
}

function FilaHoraExtra({ fila }) {
  return (
    <tr>
      <Colaborador fila={fila} />
      <td className="so-tipo">{fila.tipo}</td>
      <td>{diaSinAnio(fila.fecha)}</td>
      <td>{horario(fila.horaInicio, fila.horaFin)}</td>
      <td className="text-end">{horasCortas(fila.minutos)}</td>
      <td>
        <Estado valor={fila.estado} />
      </td>
    </tr>
  )
}

export default function Solicitudes() {
  const {
    pestana,
    setPestana,
    estado,
    setEstado,
    busqueda,
    setBusqueda,
    cuantas,
    cargando,
    error,
    texto,
    visibles,
  } = useSolicitudes()

  const Fila = pestana === 'permisos' ? FilaPermiso : FilaHoraExtra

  return (
    <>
      <Encabezado
        titulo="Permisos y horas extra"
        subtitulo="Solicitudes de cada colaborador y su estado de aprobación"
      />
      <section className="app__contenido">
        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <div className="so-barra">
              <div className="so-pestanas" role="tablist" aria-label="Tipo de solicitud">
                {PESTANAS.map((p) => (
                  <button
                    key={p.clave}
                    type="button"
                    role="tab"
                    aria-selected={pestana === p.clave}
                    className={`so-pestana ${pestana === p.clave ? 'activo' : ''}`}
                    onClick={() => setPestana(p.clave)}
                  >
                    {p.etiqueta}
                    <span className="so-cuenta">{cuantas(p.clave)}</span>
                  </button>
                ))}
              </div>
              <div className="so-filtros">
                <select
                  className="form-select"
                  aria-label="Estado"
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                >
                  {ESTADOS.map((e) => (
                    <option key={e.clave} value={e.clave}>
                      {e.etiqueta}
                    </option>
                  ))}
                </select>
                <input
                  className="form-control"
                  type="search"
                  placeholder="Buscar colaborador o tipo"
                  aria-label="Buscar colaborador o tipo"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <div className="table-responsive">
              <table className="table align-middle so-tabla">
                <thead>
                  <tr>
                    <th>Colaborador</th>
                    <th>Tipo</th>
                    <th>Fecha</th>
                    <th>Horario</th>
                    <th className="text-end">Duración</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {cargando && (
                    <tr>
                      <td colSpan={6} className="so-vacio">
                        Cargando...
                      </td>
                    </tr>
                  )}
                  {!cargando && visibles.length === 0 && (
                    <tr>
                      <td colSpan={6} className="so-vacio">
                        {texto || estado
                          ? 'Ningún resultado con esos filtros.'
                          : 'Todavía no hay solicitudes. Impórtalas desde "Permisos y horas extra → Importar".'}
                      </td>
                    </tr>
                  )}
                  {visibles.map((fila) => (
                    <Fila key={fila.id} fila={fila} />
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
