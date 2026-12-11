
async function crearImportacion(trx, datos) {
  const [importacion] = await trx('importaciones')
    .insert({
      tipo: datos.tipo ?? 'marcaciones',
      nombre_archivo: datos.nombreArchivo,
      hash_archivo: datos.hashArchivo,
      estado: 'procesando',
      usuario_id: datos.usuarioId,
      total_registros: datos.totalRegistros,
      registros_procesados: 0,
      registros_error: 0,
    })
    .returning('*');

  return importacion;
}

async function finalizarImportacion(trx, datos) {
  const actualizados = await trx('importaciones')
    .where({ id: datos.importacionId })
    .update({
      estado: datos.estado,
      registros_procesados: datos.registrosProcesados,
      registros_error: datos.registrosError,
      observaciones: datos.observaciones || null,
    });

  if (actualizados === 0) {
    throw new Error(
      `No existe la importación con ID ${datos.importacionId}`
    );
  }
}

async function registrarError(trx, datos) {
  await trx('errores_importacion').insert({
    importacion_id: datos.importacionId,
    numero_fila: datos.numeroFila ?? null,
    tipo: 'error',
    mensaje: datos.mensaje,
    datos: datos.datos ?? null,
  });
}

// Si el servidor se cae a mitad de una importación, la fila queda en 'procesando'
// para siempre. Al arrancar no puede haber ninguna en curso, así que se cierran.
async function cerrarImportacionesInterrumpidas(db) {
  return db('importaciones')
    .where({ estado: 'procesando' })
    .update({
      estado: 'error',
      observaciones: 'Importación interrumpida: el servidor se detuvo antes de terminar',
    });
}

module.exports = {
  cerrarImportacionesInterrumpidas,
  crearImportacion,
  finalizarImportacion,
  registrarError,
};
