import BarraApilada from '../../../components/Graficas/BarraApilada'
import { SERIE } from '../../../components/Graficas/colores'

export default function Areas({ areas, total }) {
  const principales = areas.slice(0, 4)
  const otras = areas.slice(4).reduce((suma, a) => suma + a.total, 0)
  const segmentos = otras > 0 ? [...principales, { area: 'Otras áreas', total: otras }] : principales

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <h2 className="in-titulo">Colaboradores por área</h2>
        <p className="in-ayuda">Personal activo en cada área</p>
        <div className="in-total">
          <strong>{total}</strong> colaboradores activos
        </div>
        {total > 0 && (
          <div className="mb-3">
            <BarraApilada
              alto={12}
              separacion={2}
              descripcion="Distribución de colaboradores por área"
              segmentos={segmentos.map((s, i) => ({
                clave: `a${i}`,
                valor: s.total,
                color: SERIE[i],
                etiqueta: `${s.area}: ${s.total}`,
              }))}
            />
          </div>
        )}
        <ul className="in-areas">
          {segmentos.map((s, i) => (
            <li key={s.area}>
              <i className="in-punto" style={{ background: SERIE[i] }} />
              <span className="text-capitalize">{s.area.toLowerCase()}</span>
              <strong>{s.total}</strong>
            </li>
          ))}
        </ul>
        {total === 0 && <p className="in-ayuda mb-0">Todavía no hay colaboradores registrados.</p>}
      </div>
    </div>
  )
}
