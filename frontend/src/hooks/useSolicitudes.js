import { useEffect, useState } from 'react'
import { obtenerHorasExtra, obtenerPermisos } from '../services/solicitudesApi'

export const PESTANAS = [
  { clave: 'permisos', etiqueta: 'Permisos y ausencias' },
  { clave: 'horasExtra', etiqueta: 'Horas extra' },
]

export const ESTADOS = [
  { clave: '', etiqueta: 'Todos los estados' },
  { clave: 'aprobado', etiqueta: 'Aprobado' },
  { clave: 'pendiente', etiqueta: 'Pendiente' },
  { clave: 'rechazado', etiqueta: 'Rechazado' },
  { clave: 'revocado', etiqueta: 'Revocado' },
]

const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function useSolicitudes() {
  const [datos, setDatos] = useState({ permisos: null, horasExtra: null })
  const [error, setError] = useState('')
  const [pestana, setPestana] = useState('permisos')
  const [estado, setEstado] = useState('')
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    Promise.all([obtenerPermisos(), obtenerHorasExtra()])
      .then(([permisos, horasExtra]) => setDatos({ permisos, horasExtra }))
      .catch(() => setError('No se pudieron cargar las solicitudes'))
  }, [])

  const lista = datos[pestana]
  const texto = sinTildes(busqueda.trim())
  const visibles = (lista ?? [])
    .filter((s) => !estado || s.estado === estado)
    .filter((s) => !texto || sinTildes(`${s.empleado} ${s.codigo} ${s.tipo}`).includes(texto))

  return {
    pestana,
    setPestana,
    estado,
    setEstado,
    busqueda,
    setBusqueda,
    cuantas: (clave) => datos[clave]?.length ?? 0,
    cargando: lista === null && !error,
    error,
    texto,
    visibles,
  }
}
