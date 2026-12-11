import Encabezado from '../../components/Encabezado/Encabezado'
import { diaCompleto } from '../../utils/fechas'
import useReporteDiario from '../../hooks/useReporteDiario'
import FiltrosDiario from './components/FiltrosDiario'
import ResumenDiario from './components/ResumenDiario'
import TablaAsistencia from './components/TablaAsistencia'
import './ReporteDiario.css'

export default function ReporteDiario() {
  const reporte = useReporteDiario()
  const ultima = reporte.datos?.ultimaFecha ?? ''
  const resumen = reporte.datos?.resumen ?? {
    conMarcacion: 0,
    justificadas: 0,
    diaNoLaborable: 0,
    sinMarcacion: 0,
    incompletas: 0,
  }
  const filas = reporte.datos?.filas ?? []
  const sinDatos = reporte.datos && !reporte.datos.hayMarcaciones

  return (
    <>
      <Encabezado
        titulo="Reporte diario"
        subtitulo={reporte.fecha ? diaCompleto(reporte.fecha) : 'Asistencia por empleado'}
      />
      <section className="app__contenido">
        <FiltrosDiario {...reporte} />
        <ResumenDiario resumen={resumen} tipoDia={reporte.datos?.tipoDia} />
        <TablaAsistencia
          cargando={reporte.cargando}
          error={reporte.error}
          sinDatos={sinDatos}
          ultima={ultima}
          filas={filas}
          irA={reporte.irA}
        />
      </section>
    </>
  )
}
