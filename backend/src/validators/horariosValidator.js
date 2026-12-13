const { z } = require('zod');

const { fecha } = require('./feriadosValidator');

const esquemaSemana = z.object({
  semana: fecha.refine(
    (texto) => new Date(`${texto}T00:00:00Z`).getUTCDay() === 1,
    'La semana debe empezar un lunes'
  ),
  agencia: z.string().trim().max(100).optional().transform((valor) => valor || null),
});

module.exports = { esquemaSemana };
