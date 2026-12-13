import { useState } from 'react'
import Encabezado from '../../components/Encabezado/Encabezado'
import useHorarios from '../../hooks/useHorarios'
import { diaSinAnio, horasCortas, moverDia, rangoDeFechas } from '../../utils/fechas'
import './Horarios.css'

const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Horarios() {
  const { semana, irASemana, agencia, setAgencia, horario, error } = useHorarios()
  const [busqueda, setBusqueda] = useState('')

  const texto = sinTildes(busqueda.trim())
  const colaboradores = (horario?.colaboradores ?? []).filter(
    (c) => !texto || sinTildes(`${c.colaborador} ${c.codigo}`).includes(texto),
  )

  return (
    <>
      <Encabezado
        titulo="Horarios de turno"
        subtitulo="Horario planificado de cada colaborador, según el Excel de NETTplus"
      />

      <section className="app__contenido">
        <div className="card panel-tarjeta">
          <div className="card-body p-4">
            <div className="ho-barra">
              <h2 className="ho-titulo">Semana del {rangoDeFechas(semana, moverDia(semana, 6))}</h2>
              <div className="ho-filtros">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label="Semana anterior"
                  onClick={() => irASemana(moverDia(semana, -7))}
                >
                  ‹
                </button>
                <input
                  type="date"
                  className="form-control"
                  aria-label="Ir a la semana de"
                  value={semana}
                  onChange={(e) => irASemana(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  aria-label="Semana siguiente"
                  onClick={() => irASemana(moverDia(semana, 7))}
                >
                  ›
                </button>
                <select
                  className="form-select"
                  aria-label="Agencia"
                  value={agencia}
                  onChange={(e) => setAgencia(e.target.value)}
                >
                  <option value="">Todas las agencias</option>
                  {(horario?.agencias ?? []).map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <input
                  type="search"
                  className="form-control ho-buscar"
                  placeholder="Buscar colaborador"
                  aria-label="Buscar colaborador"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <TablaSemana
              fechas={horario?.fechas ?? []}
              colaboradores={colaboradores}
              cargando={!horario && !error}
              vacio={texto ? 'Ningún resultado para esa búsqueda.' : 'No hay horarios para esta semana.'}
            />
          </div>
        </div>
      </section>
    </>
  )
}

function TablaSemana({ fechas, colaboradores, cargando, vacio }) {
  const columnas = (fechas.length || 7) + 2

  return (
    <div className="table-responsive">
      <table className="table align-middle ho-tabla">
        <thead>
          <tr>
            <th>Colaborador</th>
            {fechas.map((fecha) => (
              <th key={fecha} className="text-center">
                {diaSinAnio(fecha)}
              </th>
            ))}
            <th className="text-end">Semana</th>
          </tr>
        </thead>
        <tbody>
          {cargando && (
            <tr>
              <td colSpan={columnas} className="ho-vacio">
                Cargando...
              </td>
            </tr>
          )}
          {!cargando && colaboradores.length === 0 && (
            <tr>
              <td colSpan={columnas} className="ho-vacio">
                {vacio}
              </td>
            </tr>
          )}
          {colaboradores.map((c) => (
            <tr key={c.empleadoId}>
              <td>
                <div className="ho-nombre">{c.colaborador}</div>
                <div className="ho-detalle">
                  ID {c.codigo}
                  {c.agencia && ` · ${c.agencia}`}
                </div>
              </td>
              {fechas.map((fecha) => (
                <td key={fecha} className="text-center">
                  <CeldaDia dia={c.dias[fecha]} />
                </td>
              ))}
              <td className="text-end ho-total">{horasCortas(c.minutosSemana)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CeldaDia({ dia }) {
  if (!dia) return <span className="ho-sin">—</span>
  if (dia.libre) return <span className="ho-libre">Libre</span>

  return (
    <div className="ho-celda">
      <span>
        {dia.entrada1}–{dia.salida1}
      </span>
      {dia.entrada2 && (
        <span>
          {dia.entrada2}–{dia.salida2}
        </span>
      )}
    </div>
  )
}
