import { useState } from 'react'
import { importarArchivo } from '../services/importacionesApi'

const MAX_MB = 30
export default function useCargaExcel(ruta, alTerminar, deshabilitada = false) {
  const [archivo, setArchivo] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [arrastrando, setArrastrando] = useState(false)
  const [error, setError] = useState('')
  const [resultado, setResultado] = useState(null)
  function elegir(nuevo) {
    setResultado(null)
    setError('')
    setArchivo(null)
    if (!nuevo || deshabilitada) return
    if (!nuevo.name.toLowerCase().endsWith('.xlsx')) {
      setError('Solo se permiten archivos Excel con extensión .xlsx')
      return
    }
    if (nuevo.size > MAX_MB * 1024 * 1024) {
      setError(`El archivo supera el límite de ${MAX_MB} MB`)
      return
    }
    setArchivo(nuevo)
  }
  function alSoltar(evento) {
    evento.preventDefault()
    setArrastrando(false)
    elegir(evento.dataTransfer.files[0])
  }
  async function importar() {
    if (!archivo || enviando) return
    setEnviando(true)
    setError('')
    setResultado(null)
    const datos = new FormData()
    datos.append('archivo', archivo)
    try {
      const respuesta = await importarArchivo(ruta, datos)
      setResultado({ ...respuesta.resultado, nombreArchivo: archivo.name })
      setArchivo(null)
      alTerminar?.()
    } catch (fallo) {
      setError(fallo.response?.data?.mensaje ?? 'No se pudo conectar con el servidor')
    } finally {
      setEnviando(false)
    }
  }
  return {
    archivo,
    enviando,
    arrastrando,
    setArrastrando,
    error,
    resultado,
    elegir,
    alSoltar,
    importar,
    maxMb: MAX_MB,
  }
}
