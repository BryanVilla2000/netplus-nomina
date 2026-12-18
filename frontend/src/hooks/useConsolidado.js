import { useEffect, useState } from 'react'
import { describirError } from '../api/cliente'
import { descargarConsolidado, obtenerConsolidado } from '../services/consolidadoApi'
import { diaGuayaquil, etiquetaPeriodo, sumarMeses } from '../utils/fechas'

const PERIODOS_VISIBLES = 12

// del 21 en adelante ya es el período del mes siguiente
const periodoActual = () => {
  const hoy = diaGuayaquil(new Date())
  return Number(hoy.slice(8, 10)) <= 20 ? hoy.slice(0, 7) : sumarMeses(hoy.slice(0, 7), 1)
}

// con responseType 'blob' el error del backend también llega como blob: se pasa a JSON
async function mensajeDe(error) {
  const datos = error.response?.data
  if (datos instanceof Blob) {
    try {
      const json = JSON.parse(await datos.text())
      if (json?.mensaje) return json.mensaje
    } catch {
      // no era JSON: se usa el mensaje general
    }
  }
  return describirError(error).mensaje
}

const sinTildes = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export default function useConsolidado() {
  const [mesActual] = useState(periodoActual)
  const [mes, setMes] = useState(mesActual)
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState('')
  const [descargando, setDescargando] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [soloObservaciones, setSoloObservaciones] = useState(false)

  useEffect(() => {
    let activo = true
    obtenerConsolidado(mes)
      .then((datos) => {
        if (!activo) return
        setResultado(datos)
        setError('')
      })
      .catch(async (e) => {
        const mensaje = await mensajeDe(e)
        if (activo) setError(mensaje)
      })
    return () => {
      activo = false
    }
  }, [mes])

  function cambiarMes(valor) {
    setResultado(null)
    setError('')
    setMes(valor)
  }

  async function exportar() {
    setDescargando(true)
    setError('')
    try {
      await descargarConsolidado(mes)
    } catch (e) {
      setError(await mensajeDe(e))
    } finally {
      setDescargando(false)
    }
  }

  const opciones = Array.from({ length: PERIODOS_VISIBLES }, (_, i) => {
    const valor = sumarMeses(mesActual, -i)
    return { valor, etiqueta: etiquetaPeriodo(valor) }
  })

  const filas = resultado?.filas ?? []
  const texto = sinTildes(busqueda.trim())
  const visibles = filas.filter((f) => {
    if (soloObservaciones && !f.observaciones) return false
    if (!texto) return true
    const donde = sinTildes(`${f.codigo} ${f.nombres} ${f.apellidos ?? ''} ${f.departamento ?? ''}`)
    return donde.includes(texto)
  })

  const totales = filas.reduce(
    (t, f) => ({
      suplementarias: t.suplementarias + f.suplementariasMinutos,
      extraordinarias: t.extraordinarias + f.extraordinariasMinutos,
      ausentismo: t.ausentismo + f.ausentismoMinutos,
      vacaciones: t.vacaciones + f.diasVacaciones,
      faltas: t.faltas + f.faltas.length,
      conObservaciones: t.conObservaciones + (f.observaciones ? 1 : 0),
    }),
    { suplementarias: 0, extraordinarias: 0, ausentismo: 0, vacaciones: 0, faltas: 0, conObservaciones: 0 },
  )

  return {
    mes,
    setMes: cambiarMes,
    opciones,
    cargando: !resultado && !error,
    hayDatos: Boolean(resultado),
    periodo: resultado?.periodo ?? null,
    total: filas.length,
    visibles,
    totales,
    error,
    descargando,
    exportar,
    busqueda,
    setBusqueda,
    texto,
    soloObservaciones,
    setSoloObservaciones,
  }
}
