import { api } from '../api/cliente'

export function obtenerFeriados() {
  return api.get('/feriados').then((respuesta) => respuesta.data.feriados)
}
export function crearFeriado(datos) {
  return api.post('/feriados', datos)
}
export function actualizarFeriado(id, datos) {
  return api.put(`/feriados/${id}`, datos)
}
export function eliminarFeriado(id) {
  return api.delete(`/feriados/${id}`)
}
