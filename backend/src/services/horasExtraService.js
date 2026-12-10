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

module.exports = { registrarHoraExtra };