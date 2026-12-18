import BarraApilada from '../../../components/Graficas/BarraApilada'
import { COLORES } from '../../../components/Graficas/colores'
import { horasTexto, plural } from '../../../utils/formato'

export default function TarjetaHorasExtra({ extra }) {
  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className="in-acento verde" />
        <div className="in-etiqueta">Horas extra aprobadas</div>
        <div className="in-valor">
          {horasTexto(extra.aprobadasMinutos)}
          <span className="in-chip">{plural(extra.solicitudesAprobadas, 'solicitud', 'solicitudes')}</span>
        </div>
        <BarraApilada
          descripcion="Horas suplementarias y extraordinarias aprobadas"
          segmentos={[
            {
              clave: 'suplementarias',
              valor: extra.suplementariasMinutos,
              color: COLORES.azul,
              etiqueta: `Suplementarias: ${horasTexto(extra.suplementariasMinutos)} (recargo 50 %)`,
            },
            {
              clave: 'extraordinarias',
              valor: extra.extraordinariasMinutos,
              color: COLORES.amarillo,
              etiqueta: `Extraordinarias: ${horasTexto(extra.extraordinariasMinutos)} (recargo 100 %)`,
            },
          ]}
          maximo={extra.aprobadasMinutos > 0 ? undefined : 1}
        />
        <div className="in-leyenda mt-3">
          <span>
            <i className="in-punto azul" /> {horasTexto(extra.suplementariasMinutos)} suplementarias · 50 %
          </span>
          <span>
            <i className="in-punto amarillo" /> {horasTexto(extra.extraordinariasMinutos)} extraordinarias ·
            100 %
          </span>
        </div>
      </div>
    </div>
  )
}
