import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './Graficas.css'

function Detalle({ active, payload }) {
  if (!active || !payload?.length) return null

  return (
    <div className="gr-tooltip">
      {payload.map((p) => (
        <div key={p.dataKey}>
          <i style={{ background: p.color }} /> {p.payload.etiquetas[p.dataKey]}
        </div>
      ))}
    </div>
  )
}

/**
 * Barra horizontal con Recharts: un solo tramo (progreso) o varios apilados.
 * segmentos: [{ clave, valor, color, etiqueta }] · maximo: escala de la barra (por defecto, la suma)
 */
export default function BarraApilada({ segmentos, maximo, alto = 8, separacion = 0, descripcion }) {
  const total = maximo ?? segmentos.reduce((suma, s) => suma + s.valor, 0)
  const fila = { etiquetas: {} }
  for (const s of segmentos) {
    fila[s.clave] = s.valor
    fila.etiquetas[s.clave] = s.etiqueta
  }
  const radio = alto / 2

  // las esquinas redondeadas van en el primer y el último tramo que tengan valor
  const conValor = segmentos.map((s, i) => (s.valor > 0 ? i : -1)).filter((i) => i >= 0)
  const primero = conValor[0]
  const ultimo = conValor[conValor.length - 1]
  const esquinas = (i) => {
    if (i === primero && i === ultimo) return radio
    if (i === primero) return [radio, 0, 0, radio]
    if (i === ultimo) return [0, radio, radio, 0]
    return 0
  }

  return (
    <div
      className="gr-barra"
      style={{ height: alto, borderRadius: radio }}
      role="img"
      aria-label={descripcion}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={[fila]} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <XAxis type="number" hide domain={[0, total || 1]} />
          <YAxis type="category" hide />
          <Tooltip content={<Detalle />} cursor={false} wrapperStyle={{ zIndex: 5 }} />
          {segmentos.map((s, i) => (
            <Bar
              key={s.clave}
              dataKey={s.clave}
              stackId="uno"
              fill={s.color}
              stroke={separacion ? '#fff' : undefined}
              strokeWidth={separacion}
              radius={esquinas(i)}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
