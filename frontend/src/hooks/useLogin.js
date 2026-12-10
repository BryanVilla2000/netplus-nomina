import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { describirError } from '../api/cliente'
import { useAuth } from '../auth/AuthContext'

export default function useLogin() {
  const { login, aviso, limpiarAviso } = useAuth()
  const navigate = useNavigate()
  const ubicacion = useLocation()
  const destino = ubicacion.state?.desde?.pathname ?? '/'
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [mostrarClave, setMostrarClave] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const errorDeCredenciales = error?.codigo === 'CREDENCIALES_INVALIDAS'
  const usuarioConError =
    errorDeCredenciales || (error?.codigo === 'DATOS_INVALIDOS' && !usuario.trim())
  const claveConError = errorDeCredenciales || (error?.codigo === 'DATOS_INVALIDOS' && !clave)
  async function enviar(evento) {
    evento.preventDefault()
    if (enviando) return
    const nombreUsuario = usuario.trim()
    if (!nombreUsuario || !clave) {
      setError({ codigo: 'DATOS_INVALIDOS', mensaje: 'Ingresa tu usuario y tu contraseña.' })
      return
    }
    setEnviando(true)
    setError(null)
    limpiarAviso()
    try {
      await login(nombreUsuario, clave)
      navigate(destino, { replace: true })
    } catch (fallo) {
      setError(describirError(fallo))
      setEnviando(false)
    }
  }
  return {
    usuario,
    setUsuario,
    clave,
    setClave,
    mostrarClave,
    setMostrarClave,
    enviando,
    error,
    aviso,
    errorDeCredenciales,
    usuarioConError,
    claveConError,
    enviar,
  }
}
