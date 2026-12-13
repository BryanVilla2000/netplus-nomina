import { Link } from 'react-router-dom'
import Encabezado from '../../components/Encabezado/Encabezado'
import BarraApilada from '../../components/Graficas/BarraApilada'
import { COLORES, SERIE } from '../../components/Graficas/colores'
import useInicio from '../../hooks/useInicio'
import './Inicio.css'

const ZONA = 'America/Guayaquil'
const PERIODOS_VISIBLES = 12

const diaGuayaquil = (fecha) => new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA })

const sumarMeses = (mes, cantidad) => {
  const [anio, numero] = mes.split('-').map(Number)
  const indice = anio * 12 + (numero - 1) + cantidad
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const corto = (texto, conAnio) => {
  const [anio, mes, dia] = texto.split('-')
  return `${dia} ${MESES[Number(mes) - 1]}${conAnio ? ` ${anio}` : ''}`
}

const etiquetaPeriodo = (mes) =>
  `${corto(`${sumarMeses(mes, -1)}-21`, false)} – ${corto(`${mes}-20`, true)}`

const decimal = (valor) =>
  valor.toLocaleString('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const porcentaje = (valor) => `${decimal(valor)} %`

const horasTexto = (minutos) => {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')} min`
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`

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
  const { mesActual, hoy, mes, setMes, resultado, panel, mensajeError } = useInicio()
  const opciones = Array.from({ length: PERIODOS_VISIBLES }, (_, i) => sumarMeses(mesActual, -i))

  return (
    <>
      <Encabezado
        titulo="Panel principal"
        subtitulo={`${estadoDeDatos(resultado?.cargas.marcaciones ?? null, hoy)} · Resumen del período de corte`}
      >
        <label className="in-periodo">
          <span>Período de corte</span>
          <select aria-label="Período de corte" value={mes} onChange={(e) => setMes(e.target.value)}>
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
                <TarjetaIndicador
                  titulo="Asistencia"
                  color="azul"
                  valor={panel.asistencia.asistenciaPct}
                  diferencia={panel.asistencia.asistenciaDiferencia}
                  disponible={panel.asistencia.disponible}
                />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaIndicador
                  titulo="Puntualidad"
                  color="verde"
                  valor={panel.asistencia.puntualidadPct}
                  diferencia={panel.asistencia.puntualidadDiferencia}
                  disponible={panel.asistencia.disponible}
                />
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
                <Rotacion rotacion={panel.rotacion} periodo={panel.periodo} />
              </div>
              <div className="col-12 col-xl-4">
                <Atencion atencion={panel.atencion} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-xl-7">
                <MasAtrasos asistencia={panel.asistencia} />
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

// diferencia en puntos frente al período anterior; `mejorSiSube` decide el color
function Diferencia({ valor, mejorSiSube = true }) {
  if (valor === null || valor === undefined) return null

  const tono = valor === 0 ? 'neutro' : valor > 0 === mejorSiSube ? 'bien' : 'mal'
  const signo = valor > 0 ? '+' : valor < 0 ? '−' : '±'

  return (
    <span className={`in-diferencia ${tono}`} title="Frente al período anterior">
      {signo}
      {decimal(Math.abs(valor))} pts
    </span>
  )
}

function TarjetaIndicador({ titulo, color, valor, diferencia, disponible }) {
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

function TarjetaAusentismo({ ausentismo }) {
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

function TarjetaHorasExtra({ extra }) {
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

function Rotacion({ rotacion, periodo }) {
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
            {corto(periodo.desde, false)} – {corto(periodo.hasta, false)}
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

function MasAtrasos({ asistencia }) {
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
