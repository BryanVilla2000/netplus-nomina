const ErrorNegocio = require('../utils/ErrorNegocio');
const { obtenerPanel } = require('../services/panelService');

async function ver(req, res) {
  const mes = req.query.mes;

  if (mes !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    throw new ErrorNegocio('El período no es válido. Usa el formato AAAA-MM', 400, 'PERIODO_INVALIDO');
  }

  const panel = await obtenerPanel(mes);

  res.json({ ok: true, ...panel });
}

module.exports = { ver };