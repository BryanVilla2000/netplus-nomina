import { useEffect, useState } from 'react'
import { obtenerImportaciones } from '../services/importacionesApi'

export function useImportaciones() {
  const [importaciones, setImportaciones] = useState(null)
  useEffect(() => {
    obtenerImportaciones().then(setImportaciones)
  }, [])
  const recargar = () => obtenerImportaciones().then(setImportaciones)
  return { importaciones, recargar }
}
