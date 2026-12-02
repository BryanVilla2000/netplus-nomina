const db = require('../config/db');
const ErrorNegocio = require('../utils/ErrorNegocio');

const COLUMNAS = [
  'id',
  'nombre',
  'activo',
  db.raw("to_char(fecha_original, 'YYYY-MM-DD') as fecha_original"),
  db.raw("to_char(fecha_trasladada, 'YYYY-MM-DD') as fecha_trasladada"),
];

function aFeriado(fila) {
  return {
    id: fila.id,
    nombre: fila.nombre,
    fechaOriginal: fila.fecha_original,
    fechaTrasladada: fila.fecha_trasladada,
    fechaEfectiva: fila.fecha_trasladada ?? fila.fecha_original,
    activo: fila.activo,
  };
}

async function buscarPorId(id) {
  const fila = await db('feriados').select(COLUMNAS).where({ id }).first();

  if (!fila) {
    throw new ErrorNegocio('El feriado no existe', 404, 'FERIADO_NO_ENCONTRADO');
  }

  return aFeriado(fila);
}

async function verificarDuplicado(datos, idActual = null) {
  const consulta = db('feriados')
    .whereRaw('lower(nombre) = lower(?)', [datos.nombre])
    .where({ fecha_original: datos.fechaOriginal });

  if (idActual) consulta.whereNot({ id: idActual });

  if (await consulta.first()) {
    throw new ErrorNegocio(
      'Ya existe un feriado con ese nombre y esa fecha',
      409,
      'FERIADO_DUPLICADO'
    );
  }
}

async function listarFeriados() {
  const filas = await db('feriados')
    .select(COLUMNAS)
    .orderByRaw('coalesce(fecha_trasladada, fecha_original), id');

  return filas.map(aFeriado);
}

async function crearFeriado(datos) {
  await verificarDuplicado(datos);

  const [creado] = await db('feriados')
    .insert({
      nombre: datos.nombre,
      fecha_original: datos.fechaOriginal,
      fecha_trasladada: datos.fechaTrasladada,
      activo: datos.activo ?? true,
    })
    .returning('id');

  return buscarPorId(creado.id);
}

async function actualizarFeriado(id, datos) {
  await buscarPorId(id);
  await verificarDuplicado(datos, id);

  await db('feriados')
    .where({ id })
    .update({
      nombre: datos.nombre,
      fecha_original: datos.fechaOriginal,
      fecha_trasladada: datos.fechaTrasladada,
      activo: datos.activo ?? true,
    });

  return buscarPorId(id);
}

async function eliminarFeriado(id) {
  await buscarPorId(id);
  await db('feriados').where({ id }).del();
}

module.exports = {
  listarFeriados,
  crearFeriado,
  actualizarFeriado,
  eliminarFeriado,
};