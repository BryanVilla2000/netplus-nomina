
const { z } = require('zod');

// vienen en la fila 2 de cada hoja
const CAMPOS_EMPLEADO = [
  'Id del Empleado',
  'Nombres',
  'ID de Departamento',
  'Departamento',
  'ID del Cargo',
];

const COLUMNAS_MARCACION = [
  'Fecha',
  'Hora',
  'Tipo de Marcación',
  'Tipo',
  'Fuente de Datos',
];

const TIPOS_MARCACION = ['Entrada', 'Salida'];

const esquemaMarcacion = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'Los nombres son obligatorios'),
  departamentoId: z.string().regex(/^\d+$/, 'ID de departamento inválido'),
  departamento: z.string().min(1, 'El departamento es obligatorio'),
  cargoId: z.string().regex(/^\d+$/, 'ID de cargo inválido'),
  fecha: z.string().min(1, 'La fecha es obligatoria'),
  hora: z.string().min(1, 'La hora es obligatoria'),
  fechaHora: z.string().min(1, 'La fecha y hora son obligatorias'),
  tipoMarcacion: z.enum(TIPOS_MARCACION, {
    message: 'El tipo de marcación debe ser Entrada o Salida',
  }),
  tipo: z.string().optional(),
  fuenteDatos: z.string().optional(),
  datosOriginales: z.record(z.string(), z.unknown()),
});

const normalizar = (valor) => String(valor ?? '').trim().toLowerCase();

function validarColumnas(columnas) {
  const disponibles = columnas.map(normalizar);

  return COLUMNAS_MARCACION.filter(
    (columna) => !disponibles.includes(normalizar(columna))
  );
}

function nombreCanonico(encabezado) {
  return (
    [...CAMPOS_EMPLEADO, ...COLUMNAS_MARCACION].find(
      (c) => normalizar(c) === normalizar(encabezado)
    ) ??
    encabezado
  );
}

module.exports = {
  CAMPOS_EMPLEADO,
  COLUMNAS_MARCACION,
  TIPOS_MARCACION,
  esquemaMarcacion,
  validarColumnas,
  nombreCanonico,
};