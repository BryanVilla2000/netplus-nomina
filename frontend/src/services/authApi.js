import { api } from '../api/cliente'

export function cambiarClave(datos) {
  return api.put('/auth/clave', datos)
}
