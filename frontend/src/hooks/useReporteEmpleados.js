import { useEffect, useState } from 'react'
import {
  obtenerEmpleadosReporte,
  obtenerMarcacionesEmpleado,
} from '../services/reporteEmpleadosApi'

const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const mensajeDe = (error) => error.response?.data?.mensaje ?? 'No se pudo conectar con el servidor'

export default function useReporteEmpleados() {
  const [empleados, setEmpleados] = useState(null)
  const [errorLista, setErrorLista] = useState('')
  const [buscar, setBuscar] = useState('')
  const [elegido, setElegido] = useState(null)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [pagina, setPagina] = useState(1)
  const [resultado, setResultado] = useState(null)
  const [errorDetalle, setErrorDetalle] = useState({ clave: '', texto: '' })

  useEffect(() => {
    obtenerEmpleadosReporte()
      .then((respuesta) => setEmpleados(respuesta.empleados))
      .catch(() => setErrorLista('No se pudo cargar la lista de colaboradores'))
  }, [])

  const clave = elegido ? `${elegido}|${desde}|${hasta}|${pagina}` : ''
  useEffect(() => {
    if (!elegido) return undefined
    let activo = true
    const params = { pagina }
    if (desde) params.desde = desde
    if (hasta) params.hasta = hasta
    obtenerMarcacionesEmpleado(elegido, params)
      .then((respuesta) => {
        if (activo) setResultado({ clave, ...respuesta })
      })
      .catch((error) => {
        if (activo) setErrorDetalle({ clave, texto: mensajeDe(error) })
      })
    return () => {
      activo = false
    }
  }, [elegido, desde, hasta, pagina, clave])

  const texto = sinTildes(buscar.trim())
  const lista = (empleados ?? []).filter(
    (empleado) =>
      !texto ||
      sinTildes(`${empleado.nombre} ${empleado.codigo} ${empleado.departamento ?? ''}`).includes(
        texto,
      ),
  )
  const vigente = resultado?.clave === clave ? resultado : null
  const cargando = elegido && !vigente && errorDetalle.clave !== clave
  const errorActual = errorDetalle.clave === clave ? errorDetalle.texto : ''
  const seleccionado = (empleados ?? []).find((empleado) => empleado.id === elegido)

  function elegir(id) {
    setElegido(id)
    setDesde('')
    setHasta('')
    setPagina(1)
  }
  function cambiarFiltro(poner) {
    return (evento) => {
      poner(evento.target.value)
      setPagina(1)
    }
  }

  return {
    empleados,
    errorLista,
    buscar,
    setBuscar,
    elegido,
    desde,
    hasta,
    pagina,
    setPagina,
    lista,
    vigente,
    cargando,
    errorActual,
    seleccionado,
    elegir,
    cambiarFiltro,
    setDesde,
    setHasta,
  }
}
