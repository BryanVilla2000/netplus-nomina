import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/cliente'
import Encabezado from '../../components/Encabezado/Encabezado'
import './Inicio.css'

const ZONA = 'America/Guayaquil'
const COLORES_AREA = ['#233a84', '#73b542', '#fdea18', '#5b7fd0', '#b8c0dc']
const PERIODOS_VISIBLES = 12

const diaGuayaquil = (fecha) =>
  new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA })

const sumarMeses = (mes, cantidad) => {
  const [anio, numero] = mes.split('-').map(Number)
  const indice = anio * 12 + (numero - 1) + cantidad
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`
}

const mesDelPeriodoActual = () => {
  const hoy = diaGuayaquil(new Date())
  return Number(hoy.slice(8, 10)) <= 20 ? hoy.slice(0, 7) : sumarMeses(hoy.slice(0, 7), 1)
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const corto = (texto, conAnio) => {
  const [anio, mes, dia] = texto.split('-')
  return `${dia} ${MESES[Number(mes) - 1]}${conAnio ? ` ${anio}` : ''}`
}

const etiquetaPeriodo = (mes) =>
  `${corto(`${sumarMeses(mes, -1)}-21`, false)} – ${corto(`${mes}-20`, true)}`

const porcentaje = (valor) =>
  `${valor.toLocaleString('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`

const horasTexto = (minutos) => {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')} min`
}

function estadoDeDatos(cargaMarcaciones, hoy) {
  if (!cargaMarcaciones) return 'Sin cargas de marcaciones'

  const dia = diaGuayaquil(cargaMarcaciones)
  const hora = new Date(cargaMarcaciones).toLocaleTimeString('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ZONA,
  })
  const ayer = diaGuayaquil(new Date(new Date(`${hoy}T12:00:00Z`).getTime() - 86400000))

  if (dia === hoy) return `Datos al día · última carga hoy ${hora}`
  if (dia === ayer) return `Datos al día · última carga ayer ${hora}`

  return `Datos desactualizados · última carga ${corto(dia, false)} ${hora}`
}

export default function Inicio() {
  const [mesActual] = useState(mesDelPeriodoActual)
  const [hoy] = useState(() => diaGuayaquil(new Date()))
  const [mes, setMes] = useState(mesActual)
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState({ mes: '', texto: '' })

  useEffect(() => {
    let activo = true
    api
      .get('/panel', { params: { mes } })
      .then((r) => {
        if (activo) setResultado({ mes, ...r.data })
      })
      .catch(() => {
        if (activo) setError({ mes, texto: 'No se pudo cargar el panel' })
      })
    return () => {
      activo = false
    }
  }, [mes])

  const panel = resultado?.mes === mes ? resultado : null
  const mensajeError = error.mes === mes ? error.texto : ''
  const opciones = Array.from({ length: PERIODOS_VISIBLES }, (_, i) => sumarMeses(mesActual, -i))

  return (
    <>
      <Encabezado
        titulo="Panel principal"
        subtitulo={`${estadoDeDatos(resultado?.cargas.marcaciones ?? null, hoy)} · Resumen del período de corte`}
      >
        <label className="in-periodo">
          <span>Período de corte</span>
          <select
            aria-label="Período de corte"
            value={mes}
            onChange={(e) => setMes(e.target.value)}
          >
            {opciones.map((o) => (
              <option key={o} value={o}>
                {etiquetaPeriodo(o)}
              </option>
            ))}
          </select>
        </label>
      </Encabezado>

      <section className="app__contenido">
        {mensajeError && (
          <div className="alert alert-danger" role="alert">
            {mensajeError}
          </div>
        )}

        {!panel && !mensajeError && <p className="in-ayuda">Cargando...</p>}

        {panel && (
          <>
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaPendiente titulo="Asistencia" color="azul" />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaPendiente titulo="Puntualidad" color="verde" />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaAusentismo ausentismo={panel.ausentismo} />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaHorasExtra extra={panel.horasExtra} />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-xl-8">
                <div className="card panel-tarjeta h-100">
                  <div className="card-body p-4">
                    <h2 className="in-titulo">Últimos 5 días laborables</h2>
                    <p className="in-ayuda">Asistencia y puntualidad de cada día</p>
                    <div className="in-vacio">
                      <span className="in-anillo" aria-hidden="true" />
                      <p className="mb-0">
                        Disponible cuando se carguen los horarios de turno y se calcule la
                        asistencia diaria.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-xl-4">
                <Atencion atencion={panel.atencion} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-xl-7">
                <div className="card panel-tarjeta h-100">
                  <div className="card-body p-4">
                    <h2 className="in-titulo">Colaboradores con más atrasos</h2>
                    <p className="in-ayuda">Los 5 con más atrasos del período</p>
                    <div className="in-vacio">
                      <p className="mb-0">
                        Disponible cuando se carguen los horarios de turno y se calcule la
                        asistencia diaria.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-xl-5">
                <Areas areas={panel.headcount} total={panel.totalEmpleados} />
              </div>
            </div>
          </>
        )}
      </section>
    </>
  )
}

function TarjetaPendiente({ titulo, color }) {
  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className={`in-acento ${color}`} />
        <div className="in-etiqueta">{titulo}</div>
        <div className="in-valor in-valor--apagado">—</div>
        <div className="in-pista" />
        <div className="in-detalle">Disponible cuando se carguen los horarios de turno</div>
      </div>
    </div>
  )
}

function TarjetaAusentismo({ ausentismo }) {
  const total = ausentismo.aprobadoPct + ausentismo.noAprobadoPct
  const ancho = (valor) => `${Math.min(100, valor)}%`

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className="in-acento amarillo" />
        <div className="in-etiqueta">Ausentismo</div>
        <div className="in-valor">{porcentaje(total)}</div>
        <div className="in-pista">
          <span className="in-tramo azul" style={{ width: ancho(ausentismo.aprobadoPct) }} />
          <span className="in-tramo amarillo" style={{ width: ancho(ausentismo.noAprobadoPct) }} />
        </div>
        <div className="in-leyenda">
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

function TarjetaHorasExtra({ extra }) {
  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <div className="in-acento azul" />
        <div className="in-etiqueta">Horas extra aprobadas</div>
        <div className="in-valor">
          {horasTexto(extra.aprobadasMinutos)}
          <span className="in-chip">{extra.solicitudesAprobadas} solicitudes</span>
        </div>
        <div className="in-detalle">
          {horasTexto(extra.suplementariasMinutos)} suplementarias ·{' '}
          {horasTexto(extra.extraordinariasMinutos)} extraordinarias
        </div>
      </div>
    </div>
  )
}

function Atencion({ atencion }) {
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
      ruta: '/importar/permisos',
    },
    {
      clave: 'vacaciones',
      numero: atencion.colaboradoresConVacaciones,
      color: 'verde',
      titulo: 'Colaboradores con vacaciones',
      detalle: 'En el período de corte',
      ruta: '/reportes/vacaciones',
    },
  ]

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <h2 className="in-titulo">Requiere atención</h2>
        <p className="in-ayuda">Toca un elemento para ir a esa pantalla</p>
        <div className="in-atencion">
          {items.map((item) => (
            <Link key={item.clave} to={item.ruta} className="in-item">
              <span className={`in-numero ${item.color}`}>{item.numero}</span>
              <span className="in-item-texto">
                <strong>{item.titulo}</strong>
                <span>{item.detalle}</span>
              </span>
              <span className="in-flecha" aria-hidden="true">›</span>
            </Link>
          ))}
          <div className="in-item in-item--apagado">
            <span className="in-numero apagado">—</span>
            <span className="in-item-texto">
              <strong>Atrasos en el período</strong>
              <span>Disponible con los horarios de turno</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Areas({ areas, total }) {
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
          <div className="in-apilada" role="img" aria-label="Distribución de colaboradores por área">
            {segmentos.map((s, i) => (
              <span
                key={s.area}
                style={{ flexGrow: s.total, background: COLORES_AREA[i] }}
                title={`${s.area}: ${s.total}`}
              />
            ))}
          </div>
        )}
        <ul className="in-areas">
          {segmentos.map((s, i) => (
            <li key={s.area}>
              <i className="in-punto" style={{ background: COLORES_AREA[i] }} />
              <span>{s.area}</span>
              <strong>{s.total}</strong>
            </li>
          ))}
        </ul>
        {total === 0 && <p className="in-ayuda mb-0">Todavía no hay colaboradores registrados.</p>}
      </div>
    </div>
  )
}