export function decimal(valor) {
  return valor.toLocaleString('es-EC', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export function porcentaje(valor) {
  return `${decimal(valor)} %`
}

export function horasTexto(minutos) {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')} min`
}

export function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`
}
