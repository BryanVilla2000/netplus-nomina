const leerExcelPermisos = require('../utils/leerExcelPermisos');
const { normalizarPermiso } = require('../utils/normalizarPermisos');
const { registrarPermiso, listarPermisos } = require('../services/permisosService');
const { crearImportador } = require('./importarSolicitudes');

const importarPermisos = crearImportador({
  tipo: 'permisos',
  leerExcel: leerExcelPermisos,
  normalizar: normalizarPermiso,
  registrar: (trx, datos, { usuarioId }) => registrarPermiso(trx, datos, usuarioId),
  observaciones: (duplicados, actualizadas) =>
    `Permisos duplicados: ${duplicados}. Permisos actualizados: ${actualizadas}`,
});

async function listar(req, res) {
  const permisos = await listarPermisos();

  res.json({ ok: true, permisos });
}

module.exports = { importarPermisos, listar };
