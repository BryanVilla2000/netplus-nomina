import { api } from '../api/cliente'

export function obtenerSemana(semana, agencia) {
  return api
    .get('/horarios', { params: { semana, agencia: agencia || undefined } })
    .then((respuesta) => respuesta.data)
}
