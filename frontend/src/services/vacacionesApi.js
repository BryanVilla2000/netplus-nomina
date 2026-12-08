import { api } from '../api/cliente'

export function obtenerVacaciones() {
  return api.get('/vacaciones').then((respuesta) => respuesta.data)
}
