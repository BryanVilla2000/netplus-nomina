const db = require('../config/db');

function aDias(inicio, fin) {
  const aMs = (texto) => Date.parse(`${texto}T00:00:00Z`);
  return Math.round((aMs(fin) - aMs(inicio)) / 86400000) + 1;
}

function situacion(inicio, fin, hoy) {
  if (fin < hoy) return 'pasada';
  if (inicio > hoy) return 'proxima';
  return 'en_curso';
}

async function listarVacaciones() {
  const [{ hoy }] = (
    await db.raw("select to_char((now() at time zone 'America/Guayaquil')::date, 'YYYY-MM-DD') as hoy")
  ).rows;

  const filas = await db('permisos as p')
    .join('tipos_permisos as t', 't.id', 'p.tipo_permiso_id')
    .join('empleados as e', 'e.id', 'p.empleado_id')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .whereRaw("lower(t.nombre) like 'vacaciones%'")
    .where('p.estado', 'aprobado')
    .select(
      'p.id',
      'e.codigo_biometrico',
      'e.nombres',
      'e.apellidos',
      'd.nombre as departamento',
      db.raw("to_char(p.fecha_inicio, 'YYYY-MM-DD') as fecha_inicio"),
      db.raw("to_char(p.fecha_fin, 'YYYY-MM-DD') as fecha_fin")
    )
    .orderBy('p.fecha_inicio', 'desc')
    .orderBy('p.id', 'desc');

  const vacaciones = filas.map((f) => ({
    id: f.id,
    codigo: f.codigo_biometrico,
    empleado: [f.nombres, f.apellidos].filter(Boolean).join(' '),
    departamento: f.departamento,
    fechaInicio: f.fecha_inicio,
    fechaFin: f.fecha_fin,
    dias: aDias(f.fecha_inicio, f.fecha_fin),
    situacion: situacion(f.fecha_inicio, f.fecha_fin, hoy),
  }));

  return { hoy, vacaciones };
}

module.exports = { listarVacaciones };