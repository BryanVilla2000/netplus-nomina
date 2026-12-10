const { z } = require('zod');

const ErrorNegocio = require('../utils/ErrorNegocio');
const { listarEmpleados, marcacionesDeEmpleado } = require('../services/marcacionesEmpleadoService');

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
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Las fechas deben tener el formato AAAA-MM-DD')
  .refine(esFechaReal, 'La fecha no existe');

const esquemaConsulta = z.object({
  desde: fecha.optional(),
  hasta: fecha.optional(),
  pagina: z.coerce.number().int().min(1).optional().default(1),
});

async function empleados(req, res) {
  res.json({ ok: true, empleados: await listarEmpleados() });
}

async function marcaciones(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new ErrorNegocio('El identificador del colaborador no es válido', 400, 'ID_INVALIDO');
  }

  const consulta = esquemaConsulta.safeParse(req.query);

  if (!consulta.success) {
    throw new ErrorNegocio(consulta.error.issues[0].message, 400, 'DATOS_INVALIDOS');
  }

  const { desde, hasta, pagina } = consulta.data;

  if (desde && hasta && hasta < desde) {
    throw new ErrorNegocio('La fecha final no puede ser anterior a la inicial', 400, 'DATOS_INVALIDOS');
  }

  res.json({ ok: true, ...(await marcacionesDeEmpleado(id, { desde, hasta, pagina })) });
}

module.exports = { empleados, marcaciones };