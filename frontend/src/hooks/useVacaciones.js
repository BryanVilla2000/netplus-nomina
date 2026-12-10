import { useEffect, useState } from 'react'
import { obtenerVacaciones } from '../services/vacacionesApi'
import { diaCorto } from '../utils/fechas'

export const FILTROS_VACACIONES = [
  { clave: 'en_curso', etiqueta: 'De vacaciones ahora' },
  { clave: 'proxima', etiqueta: 'Próximas' },
  { clave: 'pasada', etiqueta: 'Ya tomadas' },
]

export const VACACIONES_VACIO = {
  en_curso: 'Nadie está de vacaciones en este momento.',
  proxima: 'No hay vacaciones próximas aprobadas.',
  pasada: 'Todavía no hay vacaciones tomadas registradas.',
}

const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function useVacaciones() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [elegido, setElegido] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    obtenerVacaciones()
      .then(setDatos)
      .catch(() => setError('No se pudieron cargar las vacaciones'))
  }, [])

  const lista = datos?.vacaciones ?? []
  const cuantas = (clave) => lista.filter((vacacion) => vacacion.situacion === clave).length
  const porDefecto =
    FILTROS_VACACIONES.find((filtro) => cuantas(filtro.clave) > 0)?.clave ?? 'en_curso'
  const filtro = elegido ?? porDefecto
  const texto = sinTildes(busqueda.trim())
  const visibles = lista
    .filter((vacacion) => vacacion.situacion === filtro)
    .filter(
      (vacacion) =>
        !texto || sinTildes(`${vacacion.empleado} ${vacacion.departamento ?? ''}`).includes(texto),
    )
    .sort((a, b) =>
      filtro === 'pasada'
        ? b.fechaInicio.localeCompare(a.fechaInicio)
        : a.fechaInicio.localeCompare(b.fechaInicio),
    )

  return {
    datos,
    error,
    elegido,
    setElegido,
    busqueda,
    setBusqueda,
    cuantas,
    filtro,
    texto,
    visibles,
    dia: diaCorto,
  }
}
