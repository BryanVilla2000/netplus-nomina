const db = require('../config/db');

async function obtenerEmpleado(trx, datos) {
  const existente = await trx('empleados')
    .where({ codigo_biometrico: datos.empleadoId })
    .first();

  if (existente) return existente.id;

  let departamentoId = null;

  if (datos.departamento) {
    const departamento = await trx('departamentos')
      .whereRaw('lower(nombre) = lower(?)', [datos.departamento])
      .first();

    departamentoId = departamento ? departamento.id : null;
  }

  const [nuevo] = await trx('empleados')
    .insert({
      codigo_biometrico: datos.empleadoId,
      nombres: datos.nombres,
      departamento_id: departamentoId,
    })
    .returning('id');

  return nuevo.id;
}

async function registrarHoraExtra(trx, datos, importacionId) {
  const empleadoId = await obtenerEmpleado(trx, datos);

  const existente = await trx('horas_extra')
    .where({
      empleado_id: empleadoId,
      tipo: datos.tipo,
      inicio: datos.inicio,
      fin: datos.fin,
    })
    .first();

  if (existente) {
    if (existente.estado === datos.estado && existente.comentarios === datos.comentarios) {
      return { accion: 'duplicado', horaExtraId: existente.id };
    }

    await trx('horas_extra')
      .where({ id: existente.id })
      .update({ estado: datos.estado, comentarios: datos.comentarios });

    return { accion: 'actualizado', horaExtraId: existente.id };
  }

  const [nuevo] = await trx('horas_extra')
    .insert({
      empleado_id: empleadoId,
      importacion_id: importacionId,
      tipo: datos.tipo,
      inicio: datos.inicio,
      fin: datos.fin,
      minutos: datos.minutos,
      razon: datos.razon,
      estado: datos.estado,
      comentarios: datos.comentarios,
      solicitada_en: datos.solicitadaEn,
    })
    .returning('id');

  return { accion: 'nuevo', horaExtraId: nuevo.id };
}

// todas las solicitudes de horas extra con su colaborador, la más reciente primero
async function listarHorasExtra() {
  const filas = await db('horas_extra as h')
    .join('empleados as e', 'e.id', 'h.empleado_id')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .select(
      'h.id',
      'e.codigo_biometrico',
      'e.nombres',
      'e.apellidos',
      'd.nombre as departamento',
      'h.tipo',
      db.raw("to_char(h.inicio, 'YYYY-MM-DD') as fecha"),
      db.raw("to_char(h.inicio, 'HH24:MI') as hora_inicio"),
      db.raw("to_char(h.fin, 'HH24:MI') as hora_fin"),
      'h.minutos',
      'h.razon',
      'h.estado'
    )
    .orderBy('h.inicio', 'desc')
    .orderBy('h.id', 'desc');

  return filas.map((f) => ({
    id: f.id,
    codigo: f.codigo_biometrico,
    empleado: [f.nombres, f.apellidos].filter(Boolean).join(' '),
    departamento: f.departamento,
    tipo: f.tipo,
    fecha: f.fecha,
    horaInicio: f.hora_inicio,
    horaFin: f.hora_fin,
    minutos: f.minutos,
    razon: f.razon,
    estado: f.estado,
  }));
}

module.exports = { registrarHoraExtra, listarHorasExtra };