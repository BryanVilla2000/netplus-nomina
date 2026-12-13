import { useEffect, useState } from 'react'
import { obtenerSemana } from '../services/horariosApi'
import { moverDia } from '../utils/fechas'

// lunes de la semana de una fecha AAAA-MM-DD
export function lunesDe(texto) {
  const dia = new Date(`${texto}T00:00:00Z`).getUTCDay()
  return moverDia(texto, dia === 0 ? -6 : 1 - dia)
}

const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guayaquil' })

export default function useHorarios() {
  const [semana, setSemana] = useState(() => lunesDe(hoy()))
  const [agencia, setAgencia] = useState('')
  const [horario, setHorario] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    setHorario(null)
    setError('')
    obtenerSemana(semana, agencia)
      .then((datos) => vigente && setHorario(datos))
      .catch((e) => vigente && setError(e.response?.data?.mensaje ?? 'No se pudieron cargar los horarios'))
    return () => {
      vigente = false
    }
  }, [semana, agencia])

  function irASemana(fecha) {
    if (fecha) setSemana(lunesDe(fecha))
  }

  return { semana, irASemana, agencia, setAgencia, horario, error }
}
