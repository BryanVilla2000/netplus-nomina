import { api } from '../api/cliente'

export function obtenerPermisos() {
  return api.get('/permisos').then((respuesta) => respuesta.data.permisos)
}

export function obtenerHorasExtra() {
  return api.get('/horas-extra').then((respuesta) => respuesta.data.horasExtra)
}
