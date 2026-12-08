import { api } from '../api/cliente'

export function obtenerReporteDiario({ fecha, departamento, buscar }) {
  const params = {}
  if (fecha) params.fecha = fecha
  if (departamento) params.departamento = departamento
  if (buscar.trim()) params.buscar = buscar.trim()

  return api.get('/reportes/diario', { params }).then((respuesta) => respuesta.data)
}
