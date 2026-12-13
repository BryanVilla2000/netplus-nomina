const { z } = require('zod');

const esquemaHoraExtra = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'Los nombres son obligatorios').max(100),
  departamento: z.string().nullable(),
  tipo: z.string().min(1, 'El código de pago es obligatorio').max(60),
  inicio: z.string(),
  fin: z.string(),
  minutos: z.number().int().positive('La hora de salida debe ser posterior a la de inicio'),
  razon: z.string().nullable(),
  estado: z.enum(['aprobado', 'rechazado', 'pendiente', 'revocado']),
  comentarios: z.string().nullable(),
  solicitadaEn: z.string().nullable(),
});

const {
  ESTADOS,
  sinTildes,
  texto,
  textoOpcional,
  fechaHora,
  minutosEntre,
} = require('./normalizarSolicitudes');

function unir(f) {
  return `${f.fecha} ${f.hora}`;
}

function normalizarHoraExtra(datos) {
  const inicio = fechaHora(datos.inicio, 'Hora de inicio');
  const fin = fechaHora(datos.fin, 'Hora de salida');

  const estado = ESTADOS[sinTildes(texto(datos.estado)).toLowerCase()];

  if (!estado) {
    throw new Error(`Estado de aprobación desconocido: "${texto(datos.estado)}"`);
  }

  const solicitada = textoOpcional(datos.solicitada);

  return esquemaHoraExtra.parse({
    empleadoId: texto(datos.empleadoId),
    nombres: texto(datos.nombres),
    departamento: textoOpcional(datos.departamento),
    tipo: texto(datos.tipo),
    inicio: unir(inicio),
    fin: unir(fin),
    minutos: minutosEntre(inicio, fin),
    razon: textoOpcional(datos.razon),
    estado,
    comentarios: textoOpcional(datos.comentarios),
    solicitadaEn: solicitada ? unir(fechaHora(datos.solicitada, 'Fecha de creación')) : null,
  });
}

module.exports = { normalizarHoraExtra };