import { useEffect, useState } from 'react'
import { obtenerReporteDiario } from '../services/reportesApi'

const mensajeDe = (error) => error.response?.data?.mensaje ?? 'No se pudo conectar con el servidor'

export default function useReporteDiario() {
  const [fecha, setFecha] = useState('')
  const [departamento, setDepartamento] = useState('')
  const [buscar, setBuscar] = useState('')
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerReporteDiario({ fecha: '', departamento: '', buscar: '' })
      .then((respuesta) => {
        setDatos(respuesta)
        setFecha(respuesta.fecha)
      })
      .catch((errorCarga) => setError(mensajeDe(errorCarga)))
      .finally(() => setCargando(false))
  }, [])

  function pedir(filtros) {
    setCargando(true)
    setError('')
    obtenerReporteDiario(filtros)
      .then((respuesta) => {
        setDatos(respuesta)
        setFecha(respuesta.fecha)
      })
      .catch((errorCarga) => {
        setDatos(null)
        setError(mensajeDe(errorCarga))
      })
      .finally(() => setCargando(false))
  }

  function aplicar(evento) {
    evento.preventDefault()
    if (fecha) pedir({ fecha, departamento, buscar })
  }

  function limpiar() {
    setDepartamento('')
    setBuscar('')
    pedir({ fecha: '', departamento: '', buscar: '' })
  }

  function irA(nuevaFecha) {
    setFecha(nuevaFecha)
    pedir({ fecha: nuevaFecha, departamento, buscar })
  }

  return {
    fecha,
    setFecha,
    departamento,
    setDepartamento,
    buscar,
    setBuscar,
    datos,
    cargando,
    error,
    aplicar,
    limpiar,
    irA,
  }
}
