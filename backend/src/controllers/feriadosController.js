const ErrorNegocio = require('../utils/ErrorNegocio');
const { esquemaFeriado } = require('../validators/feriadosValidator');

const {
  listarFeriados,
  crearFeriado,
  actualizarFeriado,
  eliminarFeriado,
} = require('../services/feriadosService');

function leerId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    throw new ErrorNegocio('El identificador del feriado no es válido', 400, 'ID_INVALIDO');
  }

  return id;
}

function leerDatos(req) {
  const resultado = esquemaFeriado.safeParse(req.body ?? {});

  if (!resultado.success) {
    throw new ErrorNegocio(resultado.error.issues[0].message, 400, 'DATOS_INVALIDOS');
  }

  return resultado.data;
}

async function listar(req, res) {
  const feriados = await listarFeriados();

  res.json({ ok: true, feriados });
}

async function crear(req, res) {
  const feriado = await crearFeriado(leerDatos(req));

  res.status(201).json({ ok: true, feriado });
}

async function actualizar(req, res) {
  const feriado = await actualizarFeriado(leerId(req), leerDatos(req));

  res.json({ ok: true, feriado });
}

async function eliminar(req, res) {
  await eliminarFeriado(leerId(req));

  res.json({ ok: true });
}

module.exports = { listar, crear, actualizar, eliminar };