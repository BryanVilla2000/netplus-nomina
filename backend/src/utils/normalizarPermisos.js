const { z } = require('zod');

const esquemaPermiso = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'Los nombres son obligatorios').max(100),
  apellidos: z.string().max(100).nullable(),
  departamento: z.string().nullable(),
  tipoCodigo: z.string().min(1, 'El código de pago es obligatorio').max(40),
  tipoNombre: z.string().min(1).max(100),
  fechaInicio: z.string(),
  horaInicio: z.string(),
  fechaFin: z.string(),
  horaFin: z.string(),
  minutos: z.number().int().nullable(),
  motivo: z.string().nullable(),
  comentarios: z.string().nullable(),
  estado: z.enum(['aprobado', 'rechazado', 'pendiente', 'revocado']),
  aprobador: z.string().max(150).nullable(),
});

const {
  ESTADOS,
  sinTildes,
  texto,
  textoOpcional,
  fechaHora,
  minutosEntre,
} = require('./normalizarSolicitudes');

function codigoDeTipo(nombre) {
  return sinTildes(nombre)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

function normalizarPermiso(datos) {
  const inicio = fechaHora(datos.entrada, 'Hora de entrada');
  const fin = fechaHora(datos.salida, 'Hora de salida');

  const diferencia = minutosEntre(inicio, fin);

  if (diferencia < 0) {
    throw new Error('La hora de salida es anterior a la hora de entrada');
  }

  const estadoOriginal = sinTildes(texto(datos.estado)).toLowerCase();
  const estado = ESTADOS[estadoOriginal];

  if (!estado) {
    throw new Error(`Estado de aprobación desconocido: "${texto(datos.estado)}"`);
  }

  const tipoNombre = texto(datos.tipo);

  const apellidos = textoOpcional(datos.apellidos);

  return esquemaPermiso.parse({
    empleadoId: texto(datos.empleadoId),
    nombres: texto(datos.nombres),
    apellidos: apellidos && /^[.\s]*$/.test(apellidos) ? null : apellidos,
    departamento: textoOpcional(datos.departamento),
    tipoCodigo: codigoDeTipo(tipoNombre),
    tipoNombre,
    fechaInicio: inicio.fecha,
    horaInicio: inicio.hora,
    fechaFin: fin.fecha,
    horaFin: fin.hora,
    minutos: inicio.fecha === fin.fecha ? diferencia : null,
    motivo: textoOpcional(datos.motivo),
    comentarios: textoOpcional(datos.comentarios),
    estado,
    aprobador: textoOpcional(datos.aprobador),
  });
}

module.exports = { normalizarPermiso };