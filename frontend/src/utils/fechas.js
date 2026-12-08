export function moverDia(texto, dias) {
  const fecha = new Date(`${texto}T00:00:00Z`)
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  return fecha.toISOString().slice(0, 10)
}

export function diaCompleto(texto) {
  const fecha = new Date(`${texto}T00:00:00Z`)
  const dia = fecha.toLocaleDateString('es-EC', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return dia.charAt(0).toUpperCase() + dia.slice(1)
}

export function horasYMinutos(minutos) {
  if (minutos === null || minutos === undefined) return '—'
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return `${horas} h ${String(resto).padStart(2, '0')} min`
}

export function diaCorto(texto) {
  return new Date(`${texto}T00:00:00Z`)
    .toLocaleDateString('es-EC', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .replace(/\./g, '')
}
