import { api } from '../api/cliente'

export function obtenerPanel(mes) {
  return api.get('/panel', { params: { mes } }).then((respuesta) => respuesta.data)
}
