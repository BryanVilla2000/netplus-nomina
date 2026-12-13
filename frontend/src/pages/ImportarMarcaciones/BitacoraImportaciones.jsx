import { useState } from 'react'
import './BitacoraImportaciones.css'

const ZONA = 'America/Guayaquil'

const TIPOS = {
  marcaciones: 'Marcaciones',
  permisos: 'Permisos y ausencias',
  horas_extra: 'Horas extra',
  horarios: 'Horarios',
}

const RESULTADO = {
  completada: ['Exitosa', 'ok'],
  completada_con_errores: ['Con errores', 'aviso'],
  procesando: ['Procesando', 'info'],
}

const TEXTOS_CARGA = {
  marcaciones: {
    vacio: 'Sube el Excel de marcaciones de Z-BioTime para empezar.',
    ultima: 'Última carga',
    cola: ' · Los datos tienen como máximo un día de atraso',
  },
  permisos: {
    vacio: 'Sube el reporte de permisos y ausencias de Z-BioTime para empezar.',
    ultima: 'Última carga de permisos',
    cola: '',
  },
  horas_extra: {
    vacio: 'Sube el reporte de horas extra de Z-BioTime para empezar.',
    ultima: 'Última carga de horas extra',
    cola: '',
  },
}

const soloDia = (fecha) => new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA })

const hora = (fecha) =>
  new Date(fecha).toLocaleTimeString('es-EC', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: ZONA,
  })

const diaLargo = (fecha) =>
  new Date(fecha)
    .toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: ZONA,
    })
    .replace(/\./g, '')

export function EstadoCarga({ importaciones, tipo = 'marcaciones' }) {
  const [hoy] = useState(() => soloDia(new Date()))

  if (importaciones === null) return null

  const textos = TEXTOS_CARGA[tipo]
  const ultima = importaciones.find((i) => i.tipo === tipo)
  const alDia = ultima && soloDia(ultima.fechaHora) === hoy

  let titulo = 'Aún no hay cargas'
  let detalle = textos.vacio

  if (ultima) {
    titulo = alDia ? 'Carga diaria al día' : 'Carga pendiente'
    detalle = alDia
      ? `${textos.ultima}: hoy ${hora(ultima.fechaHora)}${textos.cola}`
      : `${textos.ultima}: ${diaLargo(ultima.fechaHora)} ${hora(ultima.fechaHora)}`
  }

  return (
    <div className="bi-estado">
      <span className={`bi-punto ${ultima ? (alDia ? 'ok' : 'aviso') : ''}`} />
      <strong>{titulo}</strong>
      <span className="bi-detalle">{detalle}</span>
    </div>
  )
}

export default function BitacoraImportaciones({ importaciones: todas, tipos }) {
  const importaciones = todas && tipos ? todas.filter((i) => tipos.includes(i.tipo)) : todas

  return (
    <section className="bi-tarjeta">
      <h2 className="bi-titulo">Bitácora de importaciones</h2>
      <p className="bi-subtitulo">Una fila por cada archivo que se ha cargado</p>

      <div className="bi-scroll">
        <table className="bi-tabla">
          <thead>
            <tr>
              <th>Fecha y hora</th>
              <th>Usuario</th>
              <th>Tipo de archivo</th>
              <th>Resultado</th>
              <th>Leídas</th>
              <th>Importadas</th>
              <th>Descartadas</th>
            </tr>
          </thead>
          <tbody>
            {importaciones === null && (
              <tr>
                <td colSpan={7} className="bi-vacio">
                  Cargando...
                </td>
              </tr>
            )}
            {importaciones && importaciones.length === 0 && (
              <tr>
                <td colSpan={7} className="bi-vacio">
                  Todavía no hay importaciones.
                </td>
              </tr>
            )}
            {importaciones &&
              importaciones.map((i) => {
                const [texto, clase] = RESULTADO[i.estado] || ['Fallida', 'error']
                return (
                  <tr key={i.id}>
                    <td className="bi-fecha">
                      {diaLargo(i.fechaHora)} {hora(i.fechaHora)}
                    </td>
                    <td>{i.usuario}</td>
                    <td>{TIPOS[i.tipo] ?? i.tipo}</td>
                    <td>
                      <span className={`bi-chip ${clase}`}>{texto}</span>
                    </td>
                    <td>{i.leidas}</td>
                    <td>{i.importadas}</td>
                    <td>{i.descartadas}</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
