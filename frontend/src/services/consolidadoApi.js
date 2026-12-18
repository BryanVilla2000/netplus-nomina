import { api } from '../api/cliente'

export function obtenerConsolidado(mes) {
  return api.get('/consolidado', { params: { mes } }).then((respuesta) => respuesta.data)
}

// pide el Excel al backend y hace que el navegador lo descargue
export async function descargarConsolidado(mes) {
  const respuesta = await api.get('/consolidado/excel', {
    params: { mes },
    responseType: 'blob',
    timeout: 60000,
  })
  const url = URL.createObjectURL(respuesta.data)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `Consolidado_${mes}.xlsx`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
