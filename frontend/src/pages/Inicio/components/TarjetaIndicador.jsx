import BarraApilada from '../../../components/Graficas/BarraApilada'
import { COLORES } from '../../../components/Graficas/colores'
import { porcentaje } from '../../../utils/formato'
import Diferencia from './Diferencia'

export default function TarjetaIndicador({ titulo, color, valor, diferencia, disponible }) {
  const conDato = disponible && valor !== null

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className={`in-acento ${color}`} />
        <div className="in-etiqueta">{titulo}</div>
        <div className={`in-valor${conDato ? '' : ' in-valor--apagado'}`}>
          {conDato ? porcentaje(valor) : '—'}
          {conDato && <Diferencia valor={diferencia} />}
        </div>
        <BarraApilada
          descripcion={`${titulo}: ${conDato ? porcentaje(valor) : 'sin datos'}`}
          maximo={100}
          segmentos={[
            {
              clave: 'valor',
              valor: conDato ? valor : 0,
              color: COLORES[color],
              etiqueta: conDato ? `${titulo}: ${porcentaje(valor)}` : 'Sin datos',
            },
          ]}
        />
        <div className="in-detalle mt-3">
          {!conDato
            ? 'Disponible cuando se carguen los horarios de turno y las marcaciones'
            : diferencia === null
              ? 'Sin datos del período anterior para comparar'
              : 'frente al período anterior'}
        </div>
      </div>
    </div>
  )
}
