import Encabezado from '../../components/Encabezado/Encabezado'
import useImportarMarcaciones from '../../hooks/useImportarMarcaciones'
import ZonaArchivo from '../../components/ZonaArchivo/ZonaArchivo'
import BitacoraImportaciones, { EstadoCarga } from './BitacoraImportaciones'

export default function ImportarMarcaciones() {
  const {
    importaciones,
    archivo,
    enviando,
    arrastrando,
    setArrastrando,
    error,
    resultado,
    elegir,
    alSoltar,
    importar,
    cifras,
    nuevas,
  } = useImportarMarcaciones()

  return (
    <>
      <Encabezado
        titulo="Importar marcaciones"
        subtitulo="Sube el reporte de marcaciones exportado desde Z-BioTime (una hoja por empleado)"
      />
      <section className="app__contenido">
        <EstadoCarga importaciones={importaciones} />

        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <ZonaArchivo
              detalle="Solo .xlsx con una hoja por empleado, máximo 5 MB"
              archivo={archivo}
              arrastrando={arrastrando}
              setArrastrando={setArrastrando}
              alSoltar={alSoltar}
              elegir={elegir}
              enviando={enviando}
            />

            {error && (
              <div className="alert alert-danger mt-3 mb-0" role="alert">
                {error}
              </div>
            )}

            <div className="mt-3">
              <button
                type="button"
                className="btn btn-primary"
                disabled={!archivo || enviando}
                onClick={importar}
              >
                {enviando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Importando...
                  </>
                ) : (
                  'Importar'
                )}
              </button>
            </div>

            <div className="mt-4">
              {resultado && (
                <div
                  className={`alert ${resultado.errores > 0 ? 'alert-warning' : 'alert-success'}`}
                  role="status"
                >
                  {resultado.errores > 0
                    ? `La importación de «${resultado.nombreArchivo}» terminó, pero algunas filas tuvieron errores.`
                    : `«${resultado.nombreArchivo}» se importó correctamente.`}
                  {resultado.totalHojas > 0 && ` Se leyeron ${resultado.totalHojas} hojas (una por empleado).`}
                </div>
              )}
              <div className="row g-3 text-center">
                <Dato titulo="Filas leídas" valor={cifras.totalRegistros} />
                <Dato titulo="Marcaciones nuevas" valor={nuevas} />
                <Dato titulo="Duplicadas" valor={cifras.duplicados} />
                <Dato titulo="Con error" valor={cifras.errores} />
              </div>
            </div>
          </div>
        </div>

        <BitacoraImportaciones importaciones={importaciones} tipos={['marcaciones']} />
      </section>
    </>
  )
}

function Dato({ titulo, valor }) {
  return (
    <div className="col-6 col-md-3">
      <div className="border rounded-3 p-3">
        <div className="fs-3 fw-bold">{valor}</div>
        <div className="text-secondary small">{titulo}</div>
      </div>
    </div>
  )
}
