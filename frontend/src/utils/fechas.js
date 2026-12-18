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

// 2400 → "40 h", 2430 → "40 h 30"
export function horasCortas(minutos) {
  const resto = minutos % 60
  return `${Math.floor(minutos / 60)} h${resto ? ` ${String(resto).padStart(2, '0')}` : ''}`
}

// "lun, 07 dic" (sin año)
export function diaSinAnio(texto) {
  return new Date(`${texto}T00:00:00Z`)
    .toLocaleDateString('es-EC', { weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC' })
    .replace(/\./g, '')
}

const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre']

// "7 al 13 de diciembre de 2026", "30 de noviembre al 6 de diciembre de 2026"
// o "28 de diciembre de 2026 al 3 de enero de 2027"
export function rangoDeFechas(desde, hasta) {
  const [a1, m1, d1] = desde.split('-').map(Number)
  const [a2, m2, d2] = hasta.split('-').map(Number)
  const fin = `${d2} de ${MESES_LARGOS[m2 - 1]} de ${a2}`

  if (a1 !== a2) return `${d1} de ${MESES_LARGOS[m1 - 1]} de ${a1} al ${fin}`
  if (m1 !== m2) return `${d1} de ${MESES_LARGOS[m1 - 1]} al ${fin}`
  return `${d1} al ${fin}`
}

export const ZONA = 'America/Guayaquil'

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function diaGuayaquil(fecha) {
  return new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA })
}

export function sumarMeses(mes, cantidad) {
  const [anio, numero] = mes.split('-').map(Number)
  const indice = anio * 12 + (numero - 1) + cantidad
  return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, '0')}`
}

export function fechaCorta(texto, conAnio) {
  const [anio, mes, dia] = texto.split('-')
  return `${dia} ${MESES_CORTOS[Number(mes) - 1]}${conAnio ? ` ${anio}` : ''}`
}

export function etiquetaPeriodo(mes) {
  return `${fechaCorta(`${sumarMeses(mes, -1)}-21`, false)} – ${fechaCorta(`${mes}-20`, true)}`
}
