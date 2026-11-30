import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'

const pedir = () =>
  api
    .get('/marcaciones/importaciones')
    .then((r) => r.data.importaciones)
    .catch(() => [])

export function useImportaciones() {
  const [importaciones, setImportaciones] = useState(null)

  useEffect(() => {
    let activo = true
    pedir().then((datos) => {
      if (activo) setImportaciones(datos)
    })
    return () => {
      activo = false
    }
  }, [])

  const recargar = () => pedir().then(setImportaciones)

  return { importaciones, recargar }
}