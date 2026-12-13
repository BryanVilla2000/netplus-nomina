const ErrorNegocio = require('../utils/ErrorNegocio');
const leerExcelHorarios = require('../utils/leerExcelHorarios');
const { normalizarHorarioSemana } = require('../utils/normalizarHorarios');
const { registrarHorarioSemana, listarSemana } = require('../services/horariosService');
const { esquemaSemana } = require('../validators/horariosValidator');
const { crearImportador } = require('./importarSolicitudes');

// cada fila del Excel es un colaborador en una semana
const importarHorarios = crearImportador({
  tipo: 'horarios',
  leerExcel: leerExcelHorarios,
  normalizar: normalizarHorarioSemana,
  registrar: (trx, datos, { importacionId }) => registrarHorarioSemana(trx, datos, importacionId),
  observaciones: (duplicados, actualizadas) =>
    `Semanas sin cambios: ${duplicados}. Semanas actualizadas: ${actualizadas}`,
});

async function verSemana(req, res) {
  const resultado = esquemaSemana.safeParse(req.query ?? {});

  if (!resultado.success) {
    throw new ErrorNegocio(resultado.error.issues[0].message, 400, 'DATOS_INVALIDOS');
  }

  const { semana, agencia } = resultado.data;
  const horario = await listarSemana({ lunes: semana, agencia });

  res.json({ ok: true, ...horario });
}

module.exports = { importarHorarios, verSemana };
