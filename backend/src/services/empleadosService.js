
function normalizarTexto(valor) {
  return String(valor ?? '').trim().replace(/\s+/g, ' ');
}

async function sincronizarCatalogo(
  trx,
  tabla,
  codigo,
  nombreRecibido,
  nombreProvisional
) {
  const codigoNormalizado = normalizarTexto(codigo);
  const nombre = normalizarTexto(nombreRecibido);

  let existente = null;

  if (codigoNormalizado) {
    existente = await trx(tabla)
      .where({ codigo: codigoNormalizado })
      .first();
  }

  if (!existente && nombre) {
    existente = await trx(tabla)
      .whereRaw('lower(nombre) = lower(?)', [nombre])
      .first();
  }

  const nombreFinal =
    nombre || existente?.nombre || nombreProvisional;

  if (!nombreFinal) {
    throw new Error(`El nombre para ${tabla} es obligatorio`);
  }

  const conflicto = await trx(tabla)
    .whereRaw('lower(nombre) = lower(?)', [nombreFinal])
    .modify((consulta) => {
      if (existente) {
        consulta.whereNot({ id: existente.id });
      }
    })
    .first();

  if (conflicto) {
    throw new Error(
      `El nombre "${nombreFinal}" ya está asociado a otro registro de ${tabla}`
    );
  }

  if (existente) {
    const cambios = {};

    if (existente.nombre !== nombreFinal) {
      cambios.nombre = nombreFinal;
    }

    if (!existente.codigo && codigoNormalizado) {
      cambios.codigo = codigoNormalizado;
    }

    if (Object.keys(cambios).length > 0) {
      await trx(tabla)
        .where({ id: existente.id })
        .update(cambios);
    }

    return existente.id;
  }

  const [nuevo] = await trx(tabla)
    .insert({
      codigo: codigoNormalizado || null,
      nombre: nombreFinal,
    })
    .returning('id');

  return nuevo.id;
}

async function sincronizarEmpleado(trx, datos) {
  const empleadoId = normalizarTexto(datos.empleadoId);
  const nombres = normalizarTexto(datos.nombres);
  const apellidos = normalizarTexto(datos.apellidos);

  if (!empleadoId || !nombres) {
    throw new Error(
      'El ID y los nombres del empleado son obligatorios'
    );
  }

  const departamentoId = await sincronizarCatalogo(
    trx,
    'departamentos',
    datos.departamentoId,
    datos.departamento,
    `Departamento ${datos.departamentoId}`
  );

  const cargoId = await sincronizarCatalogo(
    trx,
    'cargos',
    datos.cargoId,
    datos.cargo,
    `Cargo ${datos.cargoId}`
  );

  const existente = await trx('empleados')
    .where({ codigo_biometrico: empleadoId })
    .first();

  if (existente) {
    const cambios = {};

    if (existente.nombres !== nombres) {
      cambios.nombres = nombres;
    }

    if (existente.apellidos !== (apellidos || null)) {
      cambios.apellidos = apellidos || null;
    }

    if (existente.departamento_id !== departamentoId) {
      cambios.departamento_id = departamentoId;
    }

    if (existente.cargo_id !== cargoId) {
      cambios.cargo_id = cargoId;
    }

    if (Object.keys(cambios).length > 0) {
      await trx('empleados')
        .where({ id: existente.id })
        .update(cambios);
    }

    return existente.id;
  }

  const [nuevo] = await trx('empleados')
    .insert({
      codigo_biometrico: empleadoId,
      nombres,
      apellidos: apellidos || null,
      departamento_id: departamentoId,
      cargo_id: cargoId,
    })
    .returning('id');

  return nuevo.id;
}

module.exports = {
  sincronizarEmpleado,
};
