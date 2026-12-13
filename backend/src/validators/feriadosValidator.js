const { z } = require('zod');

function esFechaReal(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD')
  .refine(esFechaReal, 'La fecha no existe');

const esquemaFeriado = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, 'El nombre es obligatorio')
      .max(120, 'El nombre no puede superar los 120 caracteres'),
    fechaOriginal: fecha,
    fechaTrasladada: z
      .union([fecha, z.literal(''), z.null()])
      .optional()
      .transform((valor) => valor || null),
    activo: z.boolean().optional(),
  })
  .refine(
    (datos) =>
      !datos.fechaTrasladada || datos.fechaTrasladada !== datos.fechaOriginal,
    {
      message: 'La fecha trasladada debe ser distinta de la original',
      path: ['fechaTrasladada'],
    }
  );

module.exports = { esquemaFeriado, fecha };