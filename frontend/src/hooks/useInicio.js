import { useEffect, useState } from 'react'
import { obtenerPanel } from '../services/panelApi'

const ZONA = 'America/Guayaquil'
const diaGuayaquil = (fecha) => new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA })
const sumarMeses = (mes, cantidad) => {
  const [anio, numero] = mes.split('-').map(Number)
  const indice = anio * 12 + (numero - 1) + cantidad
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`
}
const periodoActual = () => {
  const hoy = diaGuayaquil(new Date())
  return Number(hoy.slice(8, 10)) <= 20 ? hoy.slice(0, 7) : sumarMeses(hoy.slice(0, 7), 1)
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
  return { mesActual, hoy, mes, setMes, resultado, panel, mensajeError }
}
