const DIA_NO_LABORABLE = {
  fin_semana: 'Fin de semana (no laborable)',
  feriado: 'Feriado (no laborable)',
}

export default function ResumenDiario({ resumen, tipoDia }) {
  const noLaborable = DIA_NO_LABORABLE[tipoDia]

  // En fin de semana o feriado nadie debe marcar: no son "justificadas"
  const tarjetas = [
    ['Con marcación', resumen.conMarcacion, 'success'],
    noLaborable
      ? [noLaborable, resumen.diaNoLaborable ?? 0, 'secondary']
      : ['Justificadas (permiso o vacaciones)', resumen.justificadas, 'primary'],
    ['Sin marcación (posible falta)', resumen.sinMarcacion, 'danger'],
    ['Marcaciones incompletas', resumen.incompletas, 'warning'],
  ]

  return (
    <div className="row g-3 mb-3">
      {tarjetas.map(([titulo, valor, color]) => (
        <div className="col-12 col-sm-6 col-lg-3" key={titulo}>
          <div className="card panel-tarjeta h-100">
            <div className="card-body">
              <div className={`bg-${color} rounded mb-2`} style={{ width: 28, height: 4 }} />
              <div className="text-secondary small">{titulo}</div>
              <div className="fs-2 fw-bold">{valor}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
