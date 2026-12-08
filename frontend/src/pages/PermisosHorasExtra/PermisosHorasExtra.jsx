import Encabezado from '../../components/Encabezado/Encabezado'
import { useImportaciones } from '../../hooks/useImportaciones'
import useCargaExcel from '../../hooks/useCargaExcel'
import BitacoraImportaciones, { EstadoCarga } from '../ImportarMarcaciones/BitacoraImportaciones'

export default function PermisosHorasExtra() {
  const { importaciones, recargar } = useImportaciones()

  return (
    <>
      <Encabezado
        titulo="Importar permisos, ausencias y horas extra"
        subtitulo="Carga los reportes del flujo de aprobación de Z-BioTime"
      />
      <section className="app__contenido">
        <EstadoCarga importaciones={importaciones} tipo="permisos" />
        <EstadoCarga importaciones={importaciones} tipo="horas_extra" />

        <div className="row g-4">
          <div className="col-12 col-lg-6">
            <TarjetaCarga
              titulo="Permisos y ausencias"
              ayuda="Solicitudes con su estado: Aprobado, Pendiente o Rechazado"
              ruta="/permisos/importar"
              alTerminar={recargar}
            />
          </div>
          <div className="col-12 col-lg-6">
            <TarjetaCarga
              titulo="Horas extra"
              ayuda="Solicitudes con su estado de aprobación"
              ruta="/horas-extra/importar"
              alTerminar={recargar}
            />
          </div>
        </div>

        <BitacoraImportaciones importaciones={importaciones} />
      </section>
    </>
  )
}

function TarjetaCarga({ titulo, ayuda, ruta, alTerminar, deshabilitada }) {
  const {
    archivo,
    enviando,
    arrastrando,
    setArrastrando,
    error,
    resultado,
    elegir,
    alSoltar,
    importar,
    maxMb,
  } = useCargaExcel(ruta, alTerminar, deshabilitada)

  return (
    <div className="card panel-tarjeta h-100">
      <div className="card-body p-4">
        <label
          className={`d-block text-center border border-2 rounded-3 p-4 ${
            arrastrando ? 'border-primary bg-primary-subtle' : 'border-secondary-subtle'
          }`}
          style={{
            borderStyle: 'dashed',
            cursor: deshabilitada ? 'not-allowed' : 'pointer',
            opacity: deshabilitada ? 0.6 : 1,
          }}
          onDragOver={(e) => {
            e.preventDefault()
            if (!deshabilitada) setArrastrando(true)
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={alSoltar}
        >
          <input
            type="file"
            accept=".xlsx"
            className="d-none"
            disabled={deshabilitada}
            onChange={(e) => {
              elegir(e.target.files[0])
              e.target.value = ''
            }}
          />
          <p className="fw-bold fs-5 mb-1">{titulo}</p>
          {archivo ? (
            <>
              <p className="fw-semibold mb-1">{archivo.name}</p>
              <p className="text-secondary small mb-0">
                {(archivo.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </>
          ) : (
            <>
              <p className="text-secondary small mb-1">{ayuda}</p>
              <p className="text-secondary small mb-0">
                {deshabilitada ? 'Próximamente' : `Formato .xlsx, máximo ${maxMb} MB`}
              </p>
            </>
          )}
        </label>

        {error && (
          <div className="alert alert-danger mt-3 mb-0" role="alert">
            {error}
          </div>
        )}

        <div className="mt-3">
          <button
            type="button"
            className="btn btn-primary"
            disabled={deshabilitada || !archivo || enviando}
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

        {resultado && (
          <div className="mt-4">
            <div
              className={`alert ${resultado.errores > 0 ? 'alert-warning' : 'alert-success'}`}
              role="status"
            >
              {resultado.errores > 0
                ? 'La importación terminó, pero algunas filas tuvieron errores.'
                : 'Importación completada correctamente.'}
            </div>
            <div className="row g-2 text-center">
              <Dato titulo="Filas leídas" valor={resultado.totalRegistros} />
              <Dato titulo="Nuevos" valor={resultado.nuevas} />
              <Dato titulo="Actualizados" valor={resultado.actualizadas} />
              <Dato titulo="Duplicados" valor={resultado.duplicados} />
              <Dato titulo="Con error" valor={resultado.errores} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Dato({ titulo, valor }) {
  return (
    <div className="col-6 col-sm-4">
      <div className="border rounded-3 p-2">
        <div className="fs-4 fw-bold">{valor}</div>
        <div className="text-secondary small">{titulo}</div>
      </div>
    </div>
  )
}
