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
      apellidos: datos.apellidos,
      departamento_id: departamentoId,
    })
    .returning('id');

  return nuevo.id;
}

async function obtenerTipoPermiso(trx, datos) {
  const existente = await trx('tipos_permisos')
    .where({ codigo: datos.tipoCodigo })
    .first();

  if (existente) return existente.id;

  const [nuevo] = await trx('tipos_permisos')
    .insert({ codigo: datos.tipoCodigo, nombre: datos.tipoNombre })
    .returning('id');

  return nuevo.id;
}

async function registrarPermiso(trx, datos, usuarioId) {
  const empleadoId = await obtenerEmpleado(trx, datos);
  const tipoPermisoId = await obtenerTipoPermiso(trx, datos);

  const existente = await trx('permisos')
    .where({
      empleado_id: empleadoId,
      tipo_permiso_id: tipoPermisoId,
      fecha_inicio: datos.fechaInicio,
      hora_inicio: datos.horaInicio,
      fecha_fin: datos.fechaFin,
      hora_fin: datos.horaFin,
    })
    .first();

  if (existente) {
    if (existente.estado === datos.estado) {
      return { accion: 'duplicado', permisoId: existente.id };
    }

    await trx('permisos')
      .where({ id: existente.id })
      .update({
        estado: datos.estado,
        comentarios: datos.comentarios,
        aprobador_nombre: datos.aprobador,
        actualizado_en: trx.fn.now(),
      });

    await trx('historial_estados_permiso').insert({
      permiso_id: existente.id,
      estado_anterior: existente.estado,
      estado_nuevo: datos.estado,
      comentario: datos.comentarios,
      usuario_id: usuarioId,
    });

    return { accion: 'actualizado', permisoId: existente.id };
  }

  const [nuevo] = await trx('permisos')
    .insert({
      empleado_id: empleadoId,
      tipo_permiso_id: tipoPermisoId,
      fecha_inicio: datos.fechaInicio,
      fecha_fin: datos.fechaFin,
      hora_inicio: datos.horaInicio,
      hora_fin: datos.horaFin,
      minutos_solicitados: datos.minutos,
      motivo: datos.motivo,
      comentarios: datos.comentarios,
      estado: datos.estado,
      aprobador_nombre: datos.aprobador,
    })
    .returning('id');

  await trx('historial_estados_permiso').insert({
    permiso_id: nuevo.id,
    estado_anterior: null,
    estado_nuevo: datos.estado,
    comentario: datos.comentarios,
    usuario_id: usuarioId,
  });

  return { accion: 'nuevo', permisoId: nuevo.id };
}

module.exports = { registrarPermiso };