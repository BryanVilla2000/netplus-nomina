import { moverDia } from '../../../utils/fechas'

export default function FiltrosDiario({
  fecha,
  setFecha,
  departamento,
  setDepartamento,
  buscar,
  setBuscar,
  datos,
  cargando,
  aplicar,
  limpiar,
  irA,
}) {
  const ultima = datos?.ultimaFecha ?? ''
  const puedeAvanzar = Boolean(fecha) && (!ultima || fecha < ultima)

  return (
    <form className="card panel-tarjeta mb-3 rd-filtros" onSubmit={aplicar}>
      <div className="card-body p-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-4">
            <label htmlFor="rd-fecha" className="form-label fw-semibold small">
              Fecha
            </label>
            <div className="rd-fecha">
              <button
                type="button"
                className="btn btn-outline-primary"
                aria-label="Día anterior"
                disabled={!fecha || cargando}
                onClick={() => irA(moverDia(fecha, -1))}
              >
                ‹
              </button>
              <input
                id="rd-fecha"
                type="date"
                className="form-control"
                value={fecha}
                max={ultima || undefined}
                onChange={(evento) => setFecha(evento.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline-primary"
                aria-label="Día siguiente"
                disabled={!puedeAvanzar || cargando}
                onClick={() => irA(moverDia(fecha, 1))}
              >
                ›
              </button>
            </div>
          </div>
          <div className="col-12 col-md-3">
            <label htmlFor="rd-departamento" className="form-label fw-semibold small">
              Departamento
            </label>
            <select
              id="rd-departamento"
              className="form-select"
              value={departamento}
              onChange={(evento) => setDepartamento(evento.target.value)}
            >
              <option value="">Todos los departamentos</option>
              {(datos?.departamentos ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-2">
            <label htmlFor="rd-buscar" className="form-label fw-semibold small">
              Colaborador
            </label>
            <input
              id="rd-buscar"
              type="search"
              className="form-control"
              placeholder="Código o nombre"
              value={buscar}
              onChange={(evento) => setBuscar(evento.target.value)}
            />
          </div>
          <div className="col-12 col-md-3 d-flex gap-2">
            <button type="button" className="btn btn-outline-primary" onClick={limpiar}>
              Limpiar
            </button>
            <button type="submit" className="btn btn-primary" disabled={!fecha || cargando}>
              Aplicar filtros
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
