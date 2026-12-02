const { listarVacaciones } = require('../services/vacacionesService');

async function listar(req, res) {
  const { hoy, vacaciones } = await listarVacaciones();

  res.json({ ok: true, hoy, vacaciones });
}

module.exports = { listar };