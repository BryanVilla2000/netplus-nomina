const ErrorNegocio = require('../utils/ErrorNegocio');
const { mesDelPeriodo } = require('../utils/periodo');
const { consolidadoDelPeriodo } = require('../services/consolidadoService');
const crearExcelConsolidado = require('../utils/crearExcelConsolidado');

// ?mes=AAAA-MM (mes en que termina el período); sin mes, el período de hoy
function leerMes(req) {
  const mes = req.query.mes;
  if (mes === undefined) {
    return mesDelPeriodo(new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guayaquil' }));
  }
  if (typeof mes !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
    throw new ErrorNegocio('El período no es válido. Usa el formato AAAA-MM', 400, 'PERIODO_INVALIDO');
  }
  return mes;
}

async function ver(req, res) {
  res.json({ ok: true, ...(await consolidadoDelPeriodo(leerMes(req))) });
}

async function exportar(req, res) {
  const datos = await consolidadoDelPeriodo(leerMes(req));
  const libro = await crearExcelConsolidado(datos);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="Consolidado_${datos.periodo.mes}.xlsx"`);
  await libro.xlsx.write(res);
  res.end();
}

module.exports = { ver, exportar };
