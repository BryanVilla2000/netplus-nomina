import { useState } from 'react'
import { describirError } from '../api/cliente'
import { cambiarClave } from '../services/authApi'

const MIN_CARACTERES = 8
const VACIO = { claveActual: '', claveNueva: '', confirmacion: '' }

function validar(datos) {
  if (!datos.claveActual) return 'Escribe tu contraseña actual'
  if (!datos.claveNueva) return 'Escribe la contraseña nueva'
  if (datos.claveNueva.length < MIN_CARACTERES)
    return `La contraseña nueva debe tener al menos ${MIN_CARACTERES} caracteres`
  if (datos.claveNueva === datos.claveActual)
    return 'La contraseña nueva debe ser distinta de la actual'
  if (datos.claveNueva !== datos.confirmacion)
    return 'La confirmación no coincide con la contraseña nueva'
  return ''
}

export default function useConfiguracion() {
  const [datos, setDatos] = useState(VACIO)
  const [mostrar, setMostrar] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const cambiar = (campo) => (evento) => {
    setError('')
    setExito('')
    setDatos({ ...datos, [campo]: evento.target.value })
  }
  async function enviar(evento) {
    evento.preventDefault()
    if (enviando) return
    const problema = validar(datos)
    if (problema) {
      setExito('')
      setError(problema)
      return
    }
    setEnviando(true)
    setError('')
    setExito('')
    try {
      await cambiarClave({ claveActual: datos.claveActual, claveNueva: datos.claveNueva })
      setDatos(VACIO)
      setExito('Tu contraseña se cambió correctamente. Úsala la próxima vez que inicies sesión.')
    } catch (fallo) {
      setError(describirError(fallo).mensaje)
    } finally {
      setEnviando(false)
    }
  }
  return {
    datos,
    mostrar,
    setMostrar,
    enviando,
    error,
    exito,
    cambiar,
    enviar,
    tipo: mostrar ? 'text' : 'password',
    minimoCaracteres: MIN_CARACTERES,
  }
}
