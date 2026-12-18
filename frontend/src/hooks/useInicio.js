import { useEffect, useState } from 'react'
import { obtenerPanel } from '../services/panelApi'
import { ZONA, diaGuayaquil, etiquetaPeriodo, fechaCorta, sumarMeses } from '../utils/fechas'

const PERIODOS_VISIBLES = 12

const periodoActual = () => {
  const hoy = diaGuayaquil(new Date())
  return Number(hoy.slice(8, 10)) <= 20 ? hoy.slice(0, 7) : sumarMeses(hoy.slice(0, 7), 1)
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

  return `Datos desactualizados · última carga ${fechaCorta(dia, false)} ${hora}`
}

export default function useInicio() {
  const [mesActual] = useState(periodoActual)
  const [hoy] = useState(() => diaGuayaquil(new Date()))
  const [mes, setMes] = useState(mesActual)
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState({ mes: '', texto: '' })
  useEffect(() => {
    let activo = true
    obtenerPanel(mes)
      .then((datos) => {
        if (activo) setResultado({ mes, ...datos })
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
  const estadoDatos = estadoDeDatos(resultado?.cargas.marcaciones ?? null, hoy)
  const opciones = Array.from({ length: PERIODOS_VISIBLES }, (_, i) => {
    const valor = sumarMeses(mesActual, -i)
    return { valor, etiqueta: etiquetaPeriodo(valor) }
  })
  return { mes, setMes, opciones, panel, mensajeError, estadoDatos }
}
