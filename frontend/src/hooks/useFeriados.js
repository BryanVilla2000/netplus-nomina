import { useEffect, useState } from 'react'
import {
  actualizarFeriado,
  crearFeriado,
  eliminarFeriado,
  obtenerFeriados,
} from '../services/feriadosApi'

const NUEVO = { nombre: '', fechaOriginal: '', fechaTrasladada: '', activo: true }
const mensajeDe = (error) =>
  error.response?.data?.mensaje ?? 'No se pudo completar la acción. Inténtalo de nuevo.'
const anioDe = (feriado) => Number(feriado.fechaEfectiva.slice(0, 4))

export default function useFeriados() {
  const [feriados, setFeriados] = useState(null)
  const [errorCarga, setErrorCarga] = useState('')
  const [anioActual] = useState(() => new Date().getFullYear())
  const [anio, setAnio] = useState(anioActual)
  const [formulario, setFormulario] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorFormulario, setErrorFormulario] = useState('')
  const [porEliminar, setPorEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [errorEliminar, setErrorEliminar] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    obtenerFeriados()
      .then(setFeriados)
      .catch(() => setErrorCarga('No se pudieron cargar los feriados'))
  }, [])

  const anios = [...new Set([anioActual, ...(feriados ?? []).map(anioDe)])].sort()
  const visibles = (feriados ?? []).filter((feriado) => anioDe(feriado) === anio)
  function abrirNuevo() {
    setErrorFormulario('')
    setFormulario(NUEVO)
  }
  function abrirEdicion(feriado) {
    setErrorFormulario('')
    setFormulario({
      id: feriado.id,
      nombre: feriado.nombre,
      fechaOriginal: feriado.fechaOriginal,
      fechaTrasladada: feriado.fechaTrasladada ?? '',
      activo: feriado.activo,
    })
  }
  async function guardar(datos) {
    setGuardando(true)
    setErrorFormulario('')
    try {
      const { id, ...cuerpo } = datos
      if (id) await actualizarFeriado(id, cuerpo)
      else await crearFeriado(cuerpo)
      setFeriados(await obtenerFeriados())
      setAnio(Number((cuerpo.fechaTrasladada || cuerpo.fechaOriginal).slice(0, 4)))
      setFormulario(null)
      setAviso(id ? 'Feriado actualizado' : 'Feriado agregado')
    } catch (error) {
      setErrorFormulario(mensajeDe(error))
    } finally {
      setGuardando(false)
    }
  }
  function pedirEliminar(feriado) {
    setErrorEliminar('')
    setPorEliminar(feriado)
  }
  async function eliminar() {
    setEliminando(true)
    setErrorEliminar('')
    try {
      await eliminarFeriado(porEliminar.id)
      setFeriados(await obtenerFeriados())
      setPorEliminar(null)
      setAviso('Feriado eliminado')
    } catch (error) {
      setErrorEliminar(mensajeDe(error))
    } finally {
      setEliminando(false)
    }
  }
  return {
    feriados,
    errorCarga,
    anioActual,
    anio,
    setAnio,
    formulario,
    setFormulario,
    guardando,
    errorFormulario,
    porEliminar,
    setPorEliminar,
    eliminando,
    errorEliminar,
    aviso,
    setAviso,
    anios,
    visibles,
    abrirNuevo,
    abrirEdicion,
    pedirEliminar,
    guardar,
    eliminar,
  }
}
