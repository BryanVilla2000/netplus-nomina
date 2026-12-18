import BarraApilada from '../../../components/Graficas/BarraApilada'
import { COLORES } from '../../../components/Graficas/colores'
import { porcentaje } from '../../../utils/formato'

export default function TarjetaAusentismo({ ausentismo }) {
  const total = ausentismo.aprobadoPct + ausentismo.noAprobadoPct

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className="in-acento amarillo" />
        <div className="in-etiqueta">Ausentismo</div>
        <div className="in-valor">{porcentaje(total)}</div>
        <BarraApilada
          descripcion={`Ausentismo: ${porcentaje(total)}`}
          maximo={Math.max(total, 10)}
          segmentos={[
            {
              clave: 'aprobado',
              valor: ausentismo.aprobadoPct,
              color: COLORES.azul,
              etiqueta: `${porcentaje(ausentismo.aprobadoPct)} aprobado · ${ausentismo.aprobadoHoras} h`,
            },
            {
              clave: 'noAprobado',
              valor: ausentismo.noAprobadoPct,
              color: COLORES.amarillo,
              etiqueta: `${porcentaje(ausentismo.noAprobadoPct)} no aprobado · ${ausentismo.noAprobadoHoras} h`,
            },
          ]}
        />
        <div className="in-leyenda mt-3">
          <span>
            <i className="in-punto azul" /> {porcentaje(ausentismo.aprobadoPct)} aprobado
          </span>
          <span>
            <i className="in-punto amarillo" /> {porcentaje(ausentismo.noAprobadoPct)} no aprobado
          </span>
        </div>
      </div>
    </div>
  )
}
