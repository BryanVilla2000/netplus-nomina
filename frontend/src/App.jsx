import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { IrAlInicio, RutaProtegida, SoloInvitados } from './auth/Rutas'
import Layout from './components/Layout/Layout'
import { RUTAS_PENDIENTES } from './components/MenuLateral/menu'
import Configuracion from './pages/Configuracion/Configuracion'
import EnConstruccion from './pages/EnConstruccion/EnConstruccion'
import Login from './pages/Login/Login'
import Inicio from './pages/Inicio/Inicio'
import Consolidado from './pages/PermisosHorasExtra/Consolidado/Consolidado'
import ImportarMarcaciones from './pages/ImportarMarcaciones/ImportarMarcaciones'
import PermisosHorasExtra from './pages/PermisosHorasExtra/PermisosHorasExtra'
import ReporteDiario from './pages/ReporteDiario/ReporteDiario'
import Feriados from './pages/Feriados/Feriados'
import Horarios from './pages/Horarios/Horarios'
import ImportarHorarios from './pages/Horarios/ImportarHorarios'
import Solicitudes from './pages/Solicitudes/Solicitudes'
import Vacaciones from './pages/Vacaciones/Vacaciones'
import ReporteEmpleados from './pages/ReporteEmpleados/ReporteEmpleados'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/login"
          element={
            <SoloInvitados>
              <Login />
            </SoloInvitados>
          }
        />

        {/* todo lo del menú lateral necesita sesión */}
        <Route
          element={
            <RutaProtegida>
              <Layout />
            </RutaProtegida>
          }
        >
          <Route
            path="/"
            element={
              <RutaProtegida permiso="ver_panel">
                <Inicio />
              </RutaProtegida>
            }
          />
          <Route
            path="/consolidado"
            element={
              <RutaProtegida permiso="ver_consolidado">
                <Consolidado />
              </RutaProtegida>
            }
          />
          <Route
            path="/importar/marcaciones"
            element={
              <RutaProtegida permiso="importar">
                <ImportarMarcaciones />
              </RutaProtegida>
            }
          />
          <Route
            path="/importar/permisos"
            element={
              <RutaProtegida permiso="importar">
                <PermisosHorasExtra />
              </RutaProtegida>
            }
          />
          <Route
            path="/reportes/diario"
            element={
              <RutaProtegida permiso="ver_panel">
                <ReporteDiario />
              </RutaProtegida>
            }
          />
          <Route
            path="/feriados"
            element={
              <RutaProtegida permiso="configurar">
                <Feriados />
              </RutaProtegida>
            }
          />
          <Route
            path="/importar/horarios"
            element={
              <RutaProtegida permiso="importar">
                <ImportarHorarios />
              </RutaProtegida>
            }
          />
          <Route
            path="/horarios"
            element={
              <RutaProtegida permiso="ver_panel">
                <Horarios />
              </RutaProtegida>
            }
          />
          <Route
            path="/solicitudes"
            element={
              <RutaProtegida permiso="ver_panel">
                <Solicitudes />
              </RutaProtegida>
            }
          />
          <Route
            path="/reportes/vacaciones"
            element={
              <RutaProtegida permiso="ver_panel">
                <Vacaciones />
              </RutaProtegida>
            }
          />
          <Route
            path="/reportes/empleados"
            element={
              <RutaProtegida permiso="ver_panel">
                <ReporteEmpleados />
              </RutaProtegida>
            }
          />

          {/* las que todavía no están hechas */}
          {RUTAS_PENDIENTES.map((pantalla) => (
            <Route
              key={pantalla.ruta}
              path={pantalla.ruta}
              element={
                <RutaProtegida permiso={pantalla.permiso}>
                  <EnConstruccion titulo={pantalla.titulo} />
                </RutaProtegida>
              }
            />
          ))}

          <Route path="/configuracion" element={<Configuracion />} />

          <Route path="*" element={<IrAlInicio />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
