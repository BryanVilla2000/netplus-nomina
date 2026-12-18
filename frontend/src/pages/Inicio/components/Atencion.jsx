import { Link } from 'react-router-dom'
import { horasTexto } from '../../../utils/formato'

export default function Atencion({ atencion }) {
  const items = [
    {
      clave: 'incompletas',
      numero: atencion.marcacionesIncompletas,
      color: 'amarillo',
      titulo: 'Marcaciones incompletas',
      detalle: 'Revisar en el reporte diario',
      ruta: '/reportes/diario',
    },
    {
      clave: 'pendientes',
      numero: atencion.solicitudesPendientes.total,
      color: 'azul',
      titulo: 'Solicitudes pendientes',
      detalle: 'Permisos y horas extra por aprobar',
      ruta: '/solicitudes',
    },
    atencion.menosDe160 && {
      clave: 'menos160',
      numero: atencion.menosDe160.total,
      color: 'rojo',
      titulo: 'Menos de 160 horas',
      detalle: atencion.menosDe160.cerrado
        ? 'Alerta en el consolidado'
        : 'Proyección al cierre del período',
      ruta: '/consolidado',
    },
    atencion.atrasos && {
      clave: 'atrasos',
      numero: atencion.atrasos.cantidad,
      color: 'rojo',
      titulo: 'Atrasos en el período',
      detalle: `${horasTexto(atencion.atrasos.minutos)} acumulados · ver consolidado`,
      ruta: '/consolidado',
    },
  ].filter(Boolean)

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <h2 className="in-titulo">Requiere atención</h2>
        <p className="in-ayuda">Toca un elemento para ir a esa pantalla</p>
        <div className="in-atencion">
          {items.map((item) => (
            <Link key={item.clave} to={item.ruta} className="in-item">
              <span className={`in-numero ${item.numero === 0 ? 'apagado' : item.color}`}>
                {item.numero}
              </span>
              <span className="in-item-texto">
                <strong>{item.titulo}</strong>
                <span>{item.detalle}</span>
              </span>
              <span className="in-flecha" aria-hidden="true">
                ›
              </span>
            </Link>
          ))}
          {!atencion.atrasos && (
            <div className="in-item in-item--apagado">
              <span className="in-numero apagado">—</span>
              <span className="in-item-texto">
                <strong>Atrasos y menos de 160 horas</strong>
                <span>Disponible con los horarios de turno</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
