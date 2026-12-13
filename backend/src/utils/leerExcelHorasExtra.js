const leerExcelSolicitudes = require('./leerExcelSolicitudes');

const COLUMNAS = {
  empleadoId: { nombre: 'ID del Empleado', obligatoria: true },
  nombres: { nombre: 'Nombres', obligatoria: true },
  departamento: { nombre: 'Departamento', obligatoria: false },
  tipo: { nombre: 'Código de pago', obligatoria: true },
  inicio: { nombre: 'Hora de Inicio HE', obligatoria: true },
  fin: { nombre: 'Hora de Salida HE', obligatoria: true },
  razon: { nombre: 'Razón de la solicitud', obligatoria: false },
  solicitada: { nombre: 'Fecha de creación', obligatoria: false },
  estado: { nombre: 'Estado de aprobación', obligatoria: true },
  comentarios: { nombre: 'Comentarios de aprobación', obligatoria: false },
};

function leerExcelHorasExtra(rutaArchivo) {
  return leerExcelSolicitudes(rutaArchivo, COLUMNAS, 'horas extra');
}

module.exports = leerExcelHorasExtra;
