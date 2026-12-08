import { useImportaciones } from './useImportaciones'
import useCargaExcel from './useCargaExcel'

export default function useImportarMarcaciones() {
  const { importaciones, recargar } = useImportaciones()
  const carga = useCargaExcel('/marcaciones/importar', recargar)
  const cifras = carga.resultado ?? { totalRegistros: 0, procesados: 0, duplicados: 0, errores: 0 }
  return { ...carga, importaciones, cifras, nuevas: cifras.procesados - cifras.duplicados }
}
