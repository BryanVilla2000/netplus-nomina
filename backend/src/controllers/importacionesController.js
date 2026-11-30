const db = require('../config/db');

async function listarImportaciones(req, res) {
  const limite = Math.min(Number(req.query.limite) || 20, 100);

  const filas = await db('importaciones as i')
    .leftJoin('usuarios as u', 'u.id', 'i.usuario_id')
    .select(
      'i.id',
      'i.tipo',
      'i.nombre_archivo',
      'i.estado',
      'i.total_registros',
      'i.creado_en',
      'u.usuario',
      db.raw(`
        case
          when i.tipo = 'marcaciones'
            then (select count(*)::int from marcaciones m where m.importacion_id = i.id)
          else i.registros_procesados
        end as importadas
      `)
    )
    .orderBy('i.id', 'desc')
    .limit(limite);

  const importaciones = filas.map((f) => ({
    id: f.id,
    tipo: f.tipo,
    fechaHora: f.creado_en,
    usuario: f.usuario,
    archivo: f.nombre_archivo,
    estado: f.estado,
    leidas: f.total_registros,
    importadas: f.importadas,
    descartadas: f.total_registros - f.importadas,
  }));

  res.json({ ok: true, importaciones });
}

module.exports = { listarImportaciones };