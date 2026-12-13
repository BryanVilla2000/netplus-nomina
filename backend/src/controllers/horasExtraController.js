const leerExcelHorasExtra = require('../utils/leerExcelHorasExtra');
const { normalizarHoraExtra } = require('../utils/normalizarHorasExtra');
const { registrarHoraExtra, listarHorasExtra } = require('../services/horasExtraService');
const { crearImportador } = require('./importarSolicitudes');

const importarHorasExtra = crearImportador({
  tipo: 'horas_extra',
  leerExcel: leerExcelHorasExtra,
  normalizar: normalizarHoraExtra,
  registrar: (trx, datos, { importacionId }) => registrarHoraExtra(trx, datos, importacionId),
  observaciones: (duplicados, actualizadas) =>
    `Solicitudes duplicadas: ${duplicados}. Solicitudes actualizadas: ${actualizadas}`,
});

async function listar(req, res) {
  const horasExtra = await listarHorasExtra();

  res.json({ ok: true, horasExtra });
}

module.exports = { importarHorasExtra, listar };
