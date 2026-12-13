const leerExcelSolicitudes = require('./leerExcelSolicitudes');

const COLUMNAS = {
  empleadoId: { nombre: 'ID del Empleado', obligatoria: true },
  nombres: { nombre: 'Nombres', obligatoria: true },
  apellidos: { nombre: 'Apellidos', obligatoria: false },
  departamento: { nombre: 'Departamento', obligatoria: false },
  entrada: { nombre: 'Hora Entrada', obligatoria: true },
  salida: { nombre: 'Hora Salida', obligatoria: true },
  motivo: { nombre: 'Motivo de Aprobación', obligatoria: false },
  tipo: { nombre: 'Código de pago', obligatoria: true },
  estado: { nombre: 'Estado de aprobación', obligatoria: true },
  comentarios: { nombre: 'Comentarios de aprobación', obligatoria: false },
  aprobador: { nombre: 'Aprobador', obligatoria: false },
};

function leerExcelPermisos(rutaArchivo) {
  return leerExcelSolicitudes(rutaArchivo, COLUMNAS, 'permisos');
}

module.exports = leerExcelPermisos;
