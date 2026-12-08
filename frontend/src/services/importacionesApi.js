import { api } from '../api/cliente'

export function obtenerImportaciones() {
  return api
    .get('/marcaciones/importaciones')
    .then((respuesta) => respuesta.data.importaciones)
    .catch(() => [])
}
export function importarArchivo(ruta, datos) {
  return api.post(ruta, datos, { timeout: 5 * 60 * 1000 }).then((respuesta) => respuesta.data)
}
