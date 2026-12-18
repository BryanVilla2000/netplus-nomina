import BarraApilada from '../../../components/Graficas/BarraApilada'
import { COLORES } from '../../../components/Graficas/colores'
import { fechaCorta } from '../../../utils/fechas'
import { plural, porcentaje } from '../../../utils/formato'
import Diferencia from './Diferencia'

export default function Rotacion({ rotacion, periodo }) {
  const areas = rotacion.areas.slice(0, 5)
  const mayor = Math.max(...areas.map((a) => a.indice), 1)

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <h2 className="in-titulo">Índice de rotación de personal</h2>
            <p className="in-ayuda">Ingresos y salidas del período de corte, general y por área</p>
          </div>
          <span className="in-insignia">
            <i className="in-punto azul" />
            {fechaCorta(periodo.desde, false)} – {fechaCorta(periodo.hasta, false)}
          </span>
        </div>

        <div className="row g-4">
          <div className="col-12 col-md-5">
            <div className="in-subtitulo">General</div>
            <div className="in-valor in-valor--grande">
              {porcentaje(rotacion.indice)}
              <Diferencia valor={rotacion.diferencia} mejorSiSube={false} />
            </div>
            <dl className="in-resumen">
              <div>
                <dt>Ingresos</dt>
                <dd>{rotacion.ingresos}</dd>
              </div>
              <div>
                <dt>Salidas</dt>
                <dd>{rotacion.salidas}</dd>
              </div>
              <div>
                <dt>Personal promedio</dt>
                <dd>{rotacion.personalPromedio.toLocaleString('es-EC')}</dd>
              </div>
            </dl>
          </div>

          <div className="col-12 col-md-7">
            <div className="in-subtitulo">Por área</div>
            {areas.length === 0 && <p className="in-ayuda">Todavía no hay marcaciones cargadas.</p>}
            <ul className="in-lista">
              {areas.map((a, i) => (
                <li key={a.area}>
                  <div className="in-lista-fila">
                    <span className="in-lista-nombre">{a.area.toLowerCase()}</span>
                    <span className="in-lista-detalle">
                      {a.ingresos + a.salidas === 0
                        ? 'Sin movimientos'
                        : `${plural(a.ingresos, 'ingreso', 'ingresos')} · ${plural(a.salidas, 'salida', 'salidas')}`}
                    </span>
                    <strong>{porcentaje(a.indice)}</strong>
                  </div>
                  <BarraApilada
                    alto={6}
                    maximo={mayor}
                    descripcion={`Rotación de ${a.area}: ${porcentaje(a.indice)}`}
                    segmentos={[
                      {
                        clave: 'indice',
                        valor: a.indice,
                        color: [COLORES.verde, COLORES.amarillo, COLORES.azul][i % 3],
                        etiqueta: `${a.area}: ${porcentaje(a.indice)} · personal promedio ${a.personalPromedio}`,
                      },
                    ]}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
