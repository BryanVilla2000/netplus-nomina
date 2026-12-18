import { decimal } from '../../../utils/formato'

// diferencia en puntos frente al período anterior; `mejorSiSube` decide el color
export default function Diferencia({ valor, mejorSiSube = true }) {
  if (valor === null || valor === undefined) return null

  const tono = valor === 0 ? 'neutro' : valor > 0 === mejorSiSube ? 'bien' : 'mal'
  const signo = valor > 0 ? '+' : valor < 0 ? '−' : '±'

  return (
    <span className={`in-diferencia ${tono}`} title="Frente al período anterior">
      {signo}
      {decimal(Math.abs(valor))} pts
    </span>
  )
}
