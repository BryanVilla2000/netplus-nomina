import './ZonaArchivo.css'

function tamano(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

/**
 * Zona para arrastrar o elegir un Excel. Tiene tres estados visibles:
 * vacía, con archivo listo para importar y subiendo.
 */
export default function ZonaArchivo({
  titulo,
  ayuda,
  detalle,
  archivo,
  arrastrando,
  setArrastrando,
  alSoltar,
  elegir,
  enviando = false,
  deshabilitada = false,
}) {
  const estado = enviando ? 'subiendo' : archivo ? 'lista' : 'vacia'
  const clases = ['za', `za--${estado}`]
  if (arrastrando) clases.push('za--arrastrando')
  if (deshabilitada) clases.push('za--deshabilitada')

  return (
    <label
      className={clases.join(' ')}
      onDragOver={(e) => {
        e.preventDefault()
        if (!deshabilitada && !enviando) setArrastrando(true)
      }}
      onDragLeave={() => setArrastrando(false)}
      onDrop={(e) => {
        if (enviando) {
          e.preventDefault()
          return
        }
        alSoltar(e)
      }}
    >
      <input
        type="file"
        accept=".xlsx"
        className="d-none"
        disabled={deshabilitada || enviando}
        onChange={(e) => {
          elegir(e.target.files[0])
          e.target.value = '' // así se puede volver a elegir el mismo archivo
        }}
      />

      {titulo && <p className="za-titulo">{titulo}</p>}

      {estado === 'vacia' && (
        <>
          <span className="za-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4M7 9l5-5 5 5" />
              <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
          </span>
          <p className="za-principal">
            {arrastrando ? 'Suelta el archivo aquí' : (ayuda ?? 'Arrastra el archivo aquí o haz clic para elegirlo')}
          </p>
          <p className="za-secundario">{detalle}</p>
        </>
      )}

      {estado !== 'vacia' && archivo && (
        <div className="za-archivo" role="status">
          <span className="za-icono za-icono--archivo" aria-hidden="true">
            {enviando ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            )}
          </span>
          <div className="za-datos">
            <span className="za-etiqueta">
              {enviando ? 'Subiendo y procesando…' : 'Archivo cargado, listo para importar'}
            </span>
            <span className="za-nombre" title={archivo.name}>
              {archivo.name}
            </span>
            <span className="za-secundario">{tamano(archivo.size)} · Excel (.xlsx)</span>
          </div>
          {!enviando && (
            <div className="za-acciones">
              <span className="za-cambiar">Cambiar</span>
              <button
                type="button"
                className="za-quitar"
                aria-label="Quitar archivo"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  elegir(null)
                }}
              >
                Quitar
              </button>
            </div>
          )}
        </div>
      )}
    </label>
  )
}
