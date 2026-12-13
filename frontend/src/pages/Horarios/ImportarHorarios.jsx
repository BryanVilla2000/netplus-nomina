import Encabezado from '../../components/Encabezado/Encabezado'
import { useImportaciones } from '../../hooks/useImportaciones'
import BitacoraImportaciones from '../ImportarMarcaciones/BitacoraImportaciones'
import { TarjetaCarga } from '../PermisosHorasExtra/PermisosHorasExtra'

export default function ImportarHorarios() {
  const { importaciones, recargar } = useImportaciones()

  return (
    <>
      <Encabezado titulo="Importar horarios" subtitulo="Sube el Excel de planificación semanal de NETTplus" />
      <section className="app__contenido">
        <div className="mb-4">
          <TarjetaCarga
            titulo="Planificación de horarios"
            ayuda="Excel con una hoja por semana"
            ruta="/horarios/importar"
            alTerminar={recargar}
          />
        </div>

        <BitacoraImportaciones importaciones={importaciones} tipos={['horarios']} />
      </section>
    </>
  )
}
