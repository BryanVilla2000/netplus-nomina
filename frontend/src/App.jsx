import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { IrAlInicio, RutaProtegida, SoloInvitados } from './auth/Rutas'
import Layout from './components/Layout/Layout'
import { RUTAS_PENDIENTES } from './components/MenuLateral/menu'
import Consolidado from './pages/PermisosHorasExtra/Consolidado/Consolidado'
import EnConstruccion from './pages/EnConstruccion/EnConstruccion'
import ReporteDiario from './pages/ReporteDiario/ReporteDiario'
import Configuracion from './pages/Configuracion/Configuracion'
import Inicio from './pages/Inicio/Inicio'
import Login from './pages/Login/Login'
import ImportarMarcaciones from './pages/ImportarMarcaciones/ImportarMarcaciones'
import PermisosHorasExtra from './pages/PermisosHorasExtra/PermisosHorasExtra'
import Feriados from './pages/Feriados/Feriados'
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

        {/* Todo lo que lleva menú lateral exige sesión; cada pantalla además exige su permiso */}
        <Route
          element={
            <RutaProtegida>
              <Layout />
            </RutaProtegida>
          }
        >
          {/* Panel principal: solo RRHH / DO */}
          <Route
            path="/"
            element={
              <RutaProtegida permiso="ver_panel">
                <Inicio />
              </RutaProtegida>
            }
          />
          {/* Reporte por período de corte: RRHH / DO y Contabilidad */}
          <Route
            path="/consolidado"
            element={
              <RutaProtegida permiso="ver_consolidado">
                <Consolidado />
              </RutaProtegida>
            }
          />
          {/* Importar marcaciones: solo RRHH / DO */}
          <Route
            path="/importar/marcaciones"
            element={
              <RutaProtegida permiso="importar">
                <ImportarMarcaciones />
              </RutaProtegida>
            }
          />
          {/* Importar permisos: solo RRHH / DO */}
          <Route
            path="/importar/permisos"
            element={
              <RutaProtegida permiso="importar">
                <PermisosHorasExtra />
              </RutaProtegida>
            }
          />
          {/* Reporte diario: solo RRHH / DO */}
          <Route
            path="/reportes/diario"
            element={
              <RutaProtegida permiso="ver_panel">
                <ReporteDiario />
              </RutaProtegida>
            }
          />
          {/* Feriados  */}
          <Route
            path="/feriados"
            element={
              <RutaProtegida permiso="configurar">
                <Feriados />
              </RutaProtegida>
            }
          />

          {/* Vacaciones por empleado: solo RRHH / DO */}
          <Route
            path="/reportes/vacaciones"
            element={
              <RutaProtegida permiso="ver_panel">
                <Vacaciones />
              </RutaProtegida>
            }
          />

          {/* Marcaciones por empleado: solo RRHH / DO */}
          <Route
            path="/reportes/empleados"
            element={
              <RutaProtegida permiso="ver_panel">
                <ReporteEmpleados />
              </RutaProtegida>
            }
          />

          {/* Pantallas del menú que aún no están implementadas */}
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

          {/* Configuración de la cuenta: cualquier usuario con sesión */}
          <Route path="/configuracion" element={<Configuracion />} />

          <Route path="*" element={<IrAlInicio />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}