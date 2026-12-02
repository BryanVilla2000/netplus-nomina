
async function obtenerEmpleado(trx, datos) {
  const empleadoId = String(datos.empleadoId ?? '').trim();

  if (!empleadoId) {
    throw new Error('El ID del empleado es obligatorio');
  }

  const existente = await trx('empleados')
    .where({ codigo_biometrico: empleadoId })
    .first();

  if (existente) {
    const cambios = {};

    if (
      datos.nombres &&
      existente.nombres !== datos.nombres
    ) {
      cambios.nombres = datos.nombres;
    }

    if (
      datos.apellidos !== undefined &&
      existente.apellidos !== datos.apellidos
    ) {
      cambios.apellidos = datos.apellidos;
    }

    if (Object.keys(cambios).length > 0) {
      await trx('empleados')
        .where({ id: existente.id })
        .update(cambios);
    }

    return existente.id;
  }

  let departamentoId = null;

  if (datos.departamento) {
    const nombreDepartamento = datos.departamento.trim();

    let departamento = await trx('departamentos')
      .whereRaw('lower(nombre) = lower(?)', [
        nombreDepartamento,
      ])
      .first();

    if (!departamento) {
      const [nuevoDepartamento] = await trx('departamentos')
        .insert({
          nombre: nombreDepartamento,
        })
        .returning('id');

      departamentoId = nuevoDepartamento.id;
    } else {
      departamentoId = departamento.id;
    }
  }

  const [nuevo] = await trx('empleados')
    .insert({
      codigo_biometrico: empleadoId,
      nombres: datos.nombres,
      apellidos: datos.apellidos,
      departamento_id: departamentoId,
    })
    .returning('id');

  return nuevo.id;
}

async function obtenerTipoPermiso(trx, datos) {
  const codigo = String(datos.tipoCodigo ?? '').trim();
  const nombre = String(datos.tipoNombre ?? '').trim();

  if (!codigo || !nombre) {
    throw new Error(
      'El código y el nombre del tipo de permiso son obligatorios'
    );
  }

  const existente = await trx('tipos_permisos')
    .where({ codigo })
    .first();

  if (existente) {
    if (existente.nombre !== nombre) {
      await trx('tipos_permisos')
        .where({ id: existente.id })
        .update({ nombre });
    }

    return existente.id;
  }

  const [nuevo] = await trx('tipos_permisos')
    .insert({
      codigo,
      nombre,
    })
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
      return {
        accion: 'duplicado',
        permisoId: existente.id,
      };
    }

    await trx('permisos')
      .where({ id: existente.id })
      .update({
        minutos_solicitados: datos.minutos,
        motivo: datos.motivo,
        comentarios: datos.comentarios,
        estado: datos.estado,
        aprobador_nombre: datos.aprobador,
      });

    return {
      accion: 'actualizado',
      permisoId: existente.id,
    };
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

  return {
    accion: 'nuevo',
    permisoId: nuevo.id,
  };
}

module.exports = {
  registrarPermiso,
};
