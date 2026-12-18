import BarraApilada from '../../../components/Graficas/BarraApilada'
import { COLORES } from '../../../components/Graficas/colores'
import { horasTexto, plural } from '../../../utils/formato'

export default function MasAtrasos({ asistencia }) {
  const lista = asistencia.disponible ? asistencia.masAtrasados : []
  const mayor = Math.max(...lista.map((c) => c.minutos), 1)

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <h2 className="in-titulo">Colaboradores con más atrasos</h2>
        <p className="in-ayuda">
          Los 5 con más tiempo de atraso del período · cantidad y tiempo acumulado (tolerancia{' '}
          {asistencia.toleranciaMinutos ?? 5} min)
        </p>

        {!asistencia.disponible && (
          <div className="in-vacio">
            <p className="mb-0">Disponible cuando se carguen los horarios de turno y las marcaciones.</p>
          </div>
        )}
        {asistencia.disponible && lista.length === 0 && (
          <p className="in-ayuda mb-0">Nadie llegó tarde en este período.</p>
        )}

        <ol className="in-ranking">
          {lista.map((c, i) => (
            <li key={c.empleadoId}>
              <span className={`in-puesto${i === 0 ? ' primero' : ''}`}>{i + 1}</span>
              <div className="flex-grow-1">
                <div className="in-lista-fila">
                  <span className="in-lista-nombre">
                    {c.nombre} · <span className="text-capitalize">{c.area.toLowerCase()}</span>
                  </span>
                  <strong>
                    {c.atrasos} · {horasTexto(c.minutos)}
                  </strong>
                </div>
                <BarraApilada
                  alto={6}
                  maximo={mayor}
                  descripcion={`${c.nombre}: ${c.atrasos} atrasos, ${horasTexto(c.minutos)}`}
                  segmentos={[
                    {
                      clave: 'minutos',
                      valor: c.minutos,
                      color: COLORES.verde,
                      etiqueta: `${plural(c.atrasos, 'atraso', 'atrasos')} · ${horasTexto(c.minutos)}`,
                    },
                  ]}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
