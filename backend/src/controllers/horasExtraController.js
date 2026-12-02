const fs = require('fs/promises');
const db = require('../config/db');

const ErrorNegocio = require('../utils/ErrorNegocio');
const calcularHash = require('../utils/calcularHash');
const leerExcelHorasExtra = require('../utils/leerExcelHorasExtra');
const { normalizarHoraExtra } = require('../utils/normalizarHorasExtra');

const {
  crearImportacion,
  finalizarImportacion,
  registrarError,
} = require('../services/importacionesService');

const { registrarHoraExtra } = require('../services/horasExtraService');

function mensajeDeError(error) {
  return error.issues?.[0]?.message ?? error.message;
}

async function importarHorasExtra(req, res, next) {
  const rutaArchivo = req.file?.path;
  let importacionId = null;

  let nuevas = 0;
  let actualizadas = 0;
  let duplicados = 0;
  let errores = 0;

  try {
    if (!req.file) {
      throw new ErrorNegocio('Debes seleccionar un archivo Excel', 400, 'SIN_ARCHIVO');
    }

    const hashArchivo = await calcularHash(rutaArchivo);

    const importacionExistente = await db('importaciones')
      .where({ hash_archivo: hashArchivo, estado: 'completada' })
      .first();

    if (importacionExistente) {
      throw new ErrorNegocio('Este archivo ya fue importado anteriormente', 409, 'ARCHIVO_REPETIDO');
    }

    const resultadoExcel = await leerExcelHorasExtra(rutaArchivo);

    const importacion = await db.transaction((trx) =>
      crearImportacion(trx, {
        tipo: 'horas_extra',
        nombreArchivo: req.file.originalname,
        hashArchivo,
        usuarioId: req.usuario.id,
        totalRegistros: resultadoExcel.totalFilas,
      })
    );

    importacionId = importacion.id;

    for (const fila of resultadoExcel.filas) {
      try {
        const datos = normalizarHoraExtra(fila.datos);

        const resultado = await db.transaction((trx) =>
          registrarHoraExtra(trx, datos, importacionId)
        );

        if (resultado.accion === 'nuevo') nuevas++;
        else if (resultado.accion === 'actualizado') actualizadas++;
        else duplicados++;
      } catch (error) {
        errores++;

        await db.transaction((trx) =>
          registrarError(trx, {
            importacionId,
            numeroFila: fila.numeroFila,
            mensaje: mensajeDeError(error),
            datos: fila.original,
          })
        );
      }
    }

    const estado = errores > 0 ? 'completada_con_errores' : 'completada';

    await db.transaction((trx) =>
      finalizarImportacion(trx, {
        importacionId,
        estado,
        registrosProcesados: nuevas + actualizadas,
        registrosError: errores,
        observaciones: `Solicitudes duplicadas: ${duplicados}. Solicitudes actualizadas: ${actualizadas}`,
      })
    );

    return res.status(200).json({
      ok: true,
      mensaje: 'Importación procesada',
      resultado: {
        importacionId,
        totalRegistros: resultadoExcel.totalFilas,
        procesados: nuevas + actualizadas,
        nuevas,
        actualizadas,
        duplicados,
        errores,
        estado,
      },
    });
  } catch (error) {
    if (importacionId) {
      try {
        await db.transaction((trx) =>
          finalizarImportacion(trx, {
            importacionId,
            estado: 'error',
            registrosProcesados: nuevas + actualizadas,
            registrosError: errores,
            observaciones: error.message,
          })
        );
      } catch (errorBD) {
        error.finalizacionError = errorBD.message;
      }
    }

    next(error);
  } finally {
    if (rutaArchivo) {
      await fs.unlink(rutaArchivo).catch(() => {});
    }
  }
}

module.exports = { importarHorasExtra };