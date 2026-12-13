import { horasYMinutos } from '../../../utils/fechas'

const estados = {
  presente: { texto: 'Presente', clase: 'text-bg-light border' },
  incompleta: {
    texto: 'Marcación incompleta',
    clase: 'text-bg-danger-subtle text-danger-emphasis',
  },
  sin_marcacion: { texto: 'Sin marcación', clase: 'text-bg-danger' },
  vacaciones: { texto: 'Vacaciones', clase: 'rd-estado--vacaciones' },
  permiso: { texto: 'Permiso aprobado', clase: 'rd-estado--permiso' },
  feriado: { texto: 'Feriado', clase: 'rd-estado--dia' },
  fin_semana: { texto: 'Fin de semana', clase: 'rd-estado--dia' },
  libre: { texto: 'Día libre', clase: 'rd-estado--dia' },
  sin_horario: { texto: 'Sin horario', clase: 'rd-estado--dia' },
}

export default function TablaAsistencia({ cargando, error, sinDatos, ultima, filas, irA }) {
  return (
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
                <th>Marcaciones</th>
                <th>Horas trabajadas</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td colSpan={7} className="text-center text-secondary py-4">
                    Cargando...
                  </td>
                </tr>
              )}
              {!cargando && !error && sinDatos && (
                <tr>
                  <td colSpan={7} className="text-center text-secondary py-4">
                    {ultima
                      ? 'No hay marcaciones importadas para esta fecha.'
                      : 'Aún no hay marcaciones importadas.'}
                    {ultima && (
                      <div className="mt-2">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => irA(ultima)}
                        >
                          Ir a la última fecha cargada
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )}
              {!cargando && !error && !sinDatos && filas.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-secondary py-4">
                    Ningún colaborador coincide con los filtros.
                  </td>
                </tr>
              )}
              {!cargando &&
                !sinDatos &&
                filas.map((fila) => {
                  const estado = estados[fila.estado]
                  return (
                    <tr key={fila.empleadoId}>
                      <td className="fw-semibold">
                        {fila.nombres}
                        <div className="text-secondary small fw-normal">Código {fila.codigo}</div>
                      </td>
                      <td>{fila.departamento ?? '—'}</td>
                      <td>{fila.entrada ?? '—'}</td>
                      <td>{fila.salida ?? (fila.estado === 'incompleta' ? 'sin salida' : '—')}</td>
                      <td className={fila.estado === 'incompleta' ? 'text-danger fw-semibold' : undefined}>
                        {fila.marcaciones}/{fila.esperadas}
                      </td>
                      <td>{horasYMinutos(fila.minutosTrabajados)}</td>
                      <td>
                        <span
                          className={`badge rounded-pill ${estado.clase}`}
                          title={fila.detalle ?? undefined}
                        >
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
  )
}
