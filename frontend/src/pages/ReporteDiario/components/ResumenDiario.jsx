const tarjetas = [
  ['Con marcación', 'conMarcacion', 'success'],
  ['Justificadas', 'justificadas', 'primary'],
  ['Sin marcación (posible falta)', 'sinMarcacion', 'danger'],
  ['Marcaciones incompletas', 'incompletas', 'warning'],
]

export default function ResumenDiario({ resumen }) {
  return (
    <div className="row g-3 mb-3">
      {tarjetas.map(([titulo, campo, color]) => (
        <div className="col-12 col-sm-6 col-lg-3" key={campo}>
          <div className="card panel-tarjeta h-100">
            <div className="card-body">
              <div className={`bg-${color} rounded mb-2`} style={{ width: 28, height: 4 }} />
              <div className="text-secondary small">{titulo}</div>
              <div className="fs-2 fw-bold">{resumen[campo]}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
