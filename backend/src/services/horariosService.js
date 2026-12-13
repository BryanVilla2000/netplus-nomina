const db = require('../config/db');
const { sumarDias } = require('../utils/normalizarHorarios');

const CAMPOS_HORARIO = ['libre', 'entrada_1', 'salida_1', 'entrada_2', 'salida_2'];

// postgres devuelve las horas como "08:30:00"
const horaCorta = (valor) => (valor ? String(valor).slice(0, 5) : null);

function filaDeDia(dia) {
  return {
    libre: dia.libre,
    entrada_1: dia.entrada1,
    salida_1: dia.salida1,
    entrada_2: dia.entrada2,
    salida_2: dia.salida2,
    minutos_planificados: dia.minutos,
  };
}

function esIgual(existente, nuevo) {
  return CAMPOS_HORARIO.every((campo) =>
    campo === 'libre'
      ? existente.libre === nuevo.libre
      : horaCorta(existente[campo]) === nuevo[campo]
  );
}

async function obtenerEmpleado(trx, datos) {
  const existente = await trx('empleados')
    .where({ codigo_biometrico: datos.empleadoId })
    .first();

  if (existente) return existente.id;

  const [nuevo] = await trx('empleados')
    .insert({ codigo_biometrico: datos.empleadoId, nombres: datos.nombres })
    .returning('id');

  return nuevo.id;
}

// guarda los días de una fila del Excel (un colaborador, una semana).
// El Excel manda: si un día cambió, se reemplaza por lo que trae el archivo.
async function registrarHorarioSemana(trx, datos, importacionId) {
  const empleadoId = await obtenerEmpleado(trx, datos);
  const cuenta = { nuevo: 0, actualizado: 0, duplicado: 0 };

  for (const dia of datos.dias) {
    const fila = { ...filaDeDia(dia), agencia: datos.agencia };
    const existente = await trx('horarios')
      .where({ empleado_id: empleadoId, fecha: dia.fecha })
      .first();

    if (!existente) {
      await trx('horarios').insert({
        ...fila,
        empleado_id: empleadoId,
        fecha: dia.fecha,
        importacion_id: importacionId,
      });
      cuenta.nuevo++;
    } else if (esIgual(existente, fila)) {
      cuenta.duplicado++;
    } else {
      await trx('horarios')
        .where({ id: existente.id })
        .update({ ...fila, importacion_id: importacionId, actualizado_en: trx.fn.now() });
      cuenta.actualizado++;
    }
  }

  if (cuenta.nuevo > 0) return { accion: 'nuevo' };
  if (cuenta.actualizado > 0) return { accion: 'actualizado' };
  return { accion: 'duplicado' };
}

const fechaTexto = (valor) =>
  valor instanceof Date ? valor.toISOString().slice(0, 10) : String(valor).slice(0, 10);

function diaDeFila(fila) {
  return {
    id: fila.id,
    fecha: fechaTexto(fila.fecha),
    libre: fila.libre,
    entrada1: horaCorta(fila.entrada_1),
    salida1: horaCorta(fila.salida_1),
    entrada2: horaCorta(fila.entrada_2),
    salida2: horaCorta(fila.salida_2),
    minutos: fila.minutos_planificados,
  };
}

// horario de la semana que empieza en `lunes`, agrupado por colaborador
async function listarSemana({ lunes, agencia }) {
  const domingo = sumarDias(lunes, 6);

  const filas = await db('horarios as h')
    .join('empleados as e', 'e.id', 'h.empleado_id')
    .whereBetween('h.fecha', [lunes, domingo])
    .modify((consulta) => {
      if (agencia) consulta.where('h.agencia', agencia);
    })
    .select(
      'h.*',
      'e.codigo_biometrico',
      db.raw("trim(concat_ws(' ', e.nombres, e.apellidos)) as colaborador")
    )
    .orderBy(['h.agencia', 'colaborador', 'h.fecha']);

  const agencias = await db('horarios')
    .whereBetween('fecha', [lunes, domingo])
    .whereNotNull('agencia')
    .distinct('agencia')
    .orderBy('agencia')
    .pluck('agencia');

  const porEmpleado = new Map();

  for (const fila of filas) {
    if (!porEmpleado.has(fila.empleado_id)) {
      porEmpleado.set(fila.empleado_id, {
        empleadoId: fila.empleado_id,
        codigo: fila.codigo_biometrico,
        colaborador: fila.colaborador,
        agencia: fila.agencia,
        minutosSemana: 0,
        dias: {},
      });
    }

    const colaborador = porEmpleado.get(fila.empleado_id);
    const dia = diaDeFila(fila);
    colaborador.dias[dia.fecha] = dia;
    colaborador.minutosSemana += dia.minutos;
  }

  const fechas = Array.from({ length: 7 }, (_, indice) => sumarDias(lunes, indice));

  return { lunes, domingo, fechas, agencias, colaboradores: [...porEmpleado.values()] };
}

module.exports = { registrarHorarioSemana, listarSemana };
