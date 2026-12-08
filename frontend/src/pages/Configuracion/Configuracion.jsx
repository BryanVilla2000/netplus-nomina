import { useAuth } from '../../auth/AuthContext'
import Encabezado from '../../components/Encabezado/Encabezado'
import useConfiguracion from '../../hooks/useConfiguracion'
import './Configuracion.css'

export default function Configuracion() {
  const { usuario } = useAuth()
  const {
    datos,
    mostrar,
    setMostrar,
    enviando,
    error,
    exito,
    cambiar,
    enviar,
    tipo,
    minimoCaracteres,
  } = useConfiguracion()

  return (
    <>
      <Encabezado titulo="Configuración" subtitulo="Administra tu cuenta" />

      <section className="app__contenido">
        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <div className="card panel-tarjeta h-100">
              <div className="card-body p-4">
                <h2 className="cf-titulo">Mi cuenta</h2>
                <dl className="cf-datos">
                  <div>
                    <dt>Nombre</dt>
                    <dd>{usuario.nombre}</dd>
                  </div>
                  <div>
                    <dt>Usuario</dt>
                    <dd>{usuario.usuario}</dd>
                  </div>
                  <div>
                    <dt>Rol</dt>
                    <dd>{usuario.rolNombre}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            <form className="card panel-tarjeta cf-form" onSubmit={enviar} noValidate>
              <div className="card-body p-4">
                <h2 className="cf-titulo">Cambiar contraseña</h2>
                <p className="cf-ayuda">
                  Usa al menos {minimoCaracteres} caracteres. Al cambiarla, tu sesión sigue abierta.
                </p>

                {exito && (
                  <div className="alert alert-success" role="status">
                    {exito}
                  </div>
                )}
                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <div className="cf-campos">
                  <div>
                    <label className="form-label" htmlFor="cf-actual">
                      Contraseña actual
                    </label>
                    <input
                      id="cf-actual"
                      className="form-control"
                      type={tipo}
                      autoComplete="current-password"
                      maxLength={128}
                      value={datos.claveActual}
                      onChange={cambiar('claveActual')}
                      disabled={enviando}
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="cf-nueva">
                      Contraseña nueva
                    </label>
                    <input
                      id="cf-nueva"
                      className="form-control"
                      type={tipo}
                      autoComplete="new-password"
                      maxLength={128}
                      value={datos.claveNueva}
                      onChange={cambiar('claveNueva')}
                      disabled={enviando}
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="cf-confirmacion">
                      Confirmar contraseña nueva
                    </label>
                    <input
                      id="cf-confirmacion"
                      className="form-control"
                      type={tipo}
                      autoComplete="new-password"
                      maxLength={128}
                      value={datos.confirmacion}
                      onChange={cambiar('confirmacion')}
                      disabled={enviando}
                    />
                  </div>
                </div>

                <div className="form-check mt-3">
                  <input
                    id="cf-mostrar"
                    className="form-check-input"
                    type="checkbox"
                    checked={mostrar}
                    onChange={(e) => setMostrar(e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="cf-mostrar">
                    Mostrar contraseñas
                  </label>
                </div>

                <div className="cf-acciones">
                  <button type="submit" className="btn btn-primary" disabled={enviando}>
                    {enviando ? 'Guardando...' : 'Cambiar contraseña'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  )
}
