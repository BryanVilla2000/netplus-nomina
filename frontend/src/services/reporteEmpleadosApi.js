import { api } from '../api/cliente'

export function obtenerEmpleadosReporte() {
  return api.get('/reportes/empleados').then((respuesta) => respuesta.data)
}

export function obtenerMarcacionesEmpleado(id, params) {
  return api
    .get(`/reportes/empleados/${id}/marcaciones`, { params })
    .then((respuesta) => respuesta.data)
}
