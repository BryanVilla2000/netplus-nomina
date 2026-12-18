import Encabezado from '../../components/Encabezado/Encabezado'
import useInicio from '../../hooks/useInicio'
import TarjetaIndicador from './components/TarjetaIndicador'
import TarjetaAusentismo from './components/TarjetaAusentismo'
import TarjetaHorasExtra from './components/TarjetaHorasExtra'
import Rotacion from './components/Rotacion'
import Atencion from './components/Atencion'
import MasAtrasos from './components/MasAtrasos'
import Areas from './components/Areas'
import './Inicio.css'

export default function Inicio() {
  const { mes, setMes, opciones, panel, mensajeError, estadoDatos } = useInicio()

  return (
    <>
      <Encabezado
        titulo="Panel principal"
        subtitulo={`${estadoDatos} · Resumen del período de corte`}
      >
        <label className="in-periodo">
          <span>Período de corte</span>
          <select aria-label="Período de corte" value={mes} onChange={(e) => setMes(e.target.value)}>
            {opciones.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>
      </Encabezado>

      <section className="app__contenido">
        {mensajeError && (
          <div className="alert alert-danger" role="alert">
            {mensajeError}
          </div>
        )}

        {!panel && !mensajeError && <p className="in-ayuda">Cargando...</p>}

        {panel && (
          <>
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaIndicador
                  titulo="Asistencia"
                  color="azul"
                  valor={panel.asistencia.asistenciaPct}
                  diferencia={panel.asistencia.asistenciaDiferencia}
                  disponible={panel.asistencia.disponible}
                />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaIndicador
                  titulo="Puntualidad"
                  color="verde"
                  valor={panel.asistencia.puntualidadPct}
                  diferencia={panel.asistencia.puntualidadDiferencia}
                  disponible={panel.asistencia.disponible}
                />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaAusentismo ausentismo={panel.ausentismo} />
              </div>
              <div className="col-12 col-md-6 col-xl-3">
                <TarjetaHorasExtra extra={panel.horasExtra} />
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-12 col-xl-8">
                <Rotacion rotacion={panel.rotacion} periodo={panel.periodo} />
              </div>
              <div className="col-12 col-xl-4">
                <Atencion atencion={panel.atencion} />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-xl-7">
                <MasAtrasos asistencia={panel.asistencia} />
              </div>
              <div className="col-12 col-xl-5">
                <Areas areas={panel.headcount} total={panel.totalEmpleados} />
              </div>
            </div>
          </>
        )}
      </section>
    </>
  )
}
