// Asistencia, puntualidad y atrasos de un período: cruza el horario planificado (Excel de horarios)
// con las marcaciones del biométrico. Regla de NETTplus: 5 minutos de tolerancia.
const db = require('../config/db');
const { recorrerDias } = require('../utils/periodo');

const TOLERANCIA_MINUTOS = 5;
const JORNADA_MINUTOS = 8 * 60;

const aMinutos = (hora) => {
  const [h, m] = String(hora).split(':').map(Number);
  return h * 60 + m;
};

async function datosDelPeriodo(desde, hasta) {
  const [horarios, marcaciones, permisos] = await Promise.all([
    db('horarios')
      .whereBetween('fecha', [desde, hasta])
      .where('libre', false)
      .select(
        'empleado_id',
        db.raw("to_char(fecha, 'YYYY-MM-DD') as fecha"),
        'entrada_1',
        'entrada_2'
      ),
    db('marcaciones')
      .where('fecha_hora', '>=', `${desde} 00:00:00`)
      .where('fecha_hora', '<', db.raw('(?::date + 1)', [hasta]))
      .orderBy(['empleado_id', 'fecha_hora'])
      .select(
        'empleado_id',
        db.raw("to_char(fecha_hora, 'YYYY-MM-DD') as fecha"),
        db.raw("to_char(fecha_hora, 'HH24:MI') as hora")
      ),
    db('permisos')
      .where('estado', 'aprobado')
      .where('fecha_inicio', '<=', hasta)
      .where('fecha_fin', '>=', desde)
      .select(
        'empleado_id',
        'minutos_solicitados',
        db.raw("to_char(fecha_inicio, 'YYYY-MM-DD') as inicio"),
        db.raw("to_char(fecha_fin, 'YYYY-MM-DD') as fin")
      ),
  ]);

  // marcaciones agrupadas por empleado y día, en minutos desde la medianoche
  const marcas = new Map();
  for (const m of marcaciones) {
    const clave = `${m.empleado_id}|${m.fecha}`;
    if (!marcas.has(clave)) marcas.set(clave, []);
    marcas.get(clave).push(aMinutos(m.hora));
  }

  // días cubiertos por un permiso aprobado: completo (vacaciones, reposo, día personal)
  // o parcial (permiso por horas, que justifica llegar tarde ese día)
  const completos = new Set();
  const parciales = new Set();
  for (const p of permisos) {
    const porHoras = p.inicio === p.fin && p.minutos_solicitados && p.minutos_solicitados < JORNADA_MINUTOS;
    for (const dia of recorrerDias(p.inicio, p.fin)) {
      (porHoras ? parciales : completos).add(`${p.empleado_id}|${dia}`);
    }
  }

  return { horarios, marcas, completos, parciales };
}

// minutos de atraso de un tramo, o 0 si llegó dentro de la tolerancia
function atraso(marca, planificada) {
  if (marca === undefined || !planificada) return 0;
  const retraso = marca - aMinutos(planificada);
  return retraso > TOLERANCIA_MINUTOS ? retraso : 0;
}

// minutos entre parejas entrada-salida
function minutosTrabajados(lista) {
  let total = 0;
  for (let i = 0; i + 1 < lista.length; i += 2) total += lista[i + 1] - lista[i];
  return total;
}

/**
 * Resumen por colaborador entre `desde` y `hasta`.
 * `bajas` (empleadoId → última fecha trabajada) evita contar como ausente a quien ya no trabaja.
 */
async function asistenciaDelPeriodo({ desde, hasta }, bajas = new Map()) {
  const { horarios, marcas, completos, parciales } = await datosDelPeriodo(desde, hasta);
  const porEmpleado = new Map();

  const resumen = (id) => {
    if (!porEmpleado.has(id)) {
      porEmpleado.set(id, {
        empleadoId: id,
        planificados: 0,
        presentes: 0,
        justificados: 0,
        ausentes: 0,
        puntuales: 0,
        atrasos: 0,
        minutosAtraso: 0,
        minutosTrabajados: 0,
      });
    }
    return porEmpleado.get(id);
  };

  for (const h of horarios) {
    const baja = bajas.get(h.empleado_id);
    if (baja && h.fecha > baja) continue;

    const clave = `${h.empleado_id}|${h.fecha}`;
    const r = resumen(h.empleado_id);
    const lista = marcas.get(clave);
    r.planificados++;

    if (!lista) {
      if (completos.has(clave)) r.justificados++;
      else r.ausentes++;
      continue;
    }

    r.presentes++;

    // entrada de la mañana (1.ª marcación) y, si el día tiene las 4 marcaciones,
    // regreso del almuerzo (3.ª); con marcaciones faltantes no se sabe cuál es cuál
    const tramos = parciales.has(clave)
      ? []
      : [atraso(lista[0], h.entrada_1), lista.length === 4 ? atraso(lista[2], h.entrada_2) : 0].filter(
          (m) => m > 0
        );

    r.atrasos += tramos.length;
    r.minutosAtraso += tramos.reduce((suma, m) => suma + m, 0);
    if (tramos.length === 0) r.puntuales++;
  }

  // horas trabajadas de todos los días con marcaciones, también fines de semana y feriados
  for (const [clave, lista] of marcas) {
    const id = Number(clave.split('|')[0]);
    if (porEmpleado.has(id)) porEmpleado.get(id).minutosTrabajados += minutosTrabajados(lista);
  }

  return [...porEmpleado.values()];
}

const redondear = (valor) => Math.round(valor * 10) / 10;

function indicadores(lista) {
  const suma = (campo) => lista.reduce((total, r) => total + r[campo], 0);
  const esperados = suma('planificados') - suma('justificados');
  const presentes = suma('presentes');

  return {
    asistenciaPct: esperados > 0 ? redondear((presentes / esperados) * 100) : null,
    puntualidadPct: presentes > 0 ? redondear((suma('puntuales') / presentes) * 100) : null,
    atrasos: suma('atrasos'),
    minutosAtraso: suma('minutosAtraso'),
  };
}

// minutos que cada colaborador todavía tiene planificados entre dos fechas
async function minutosPorTrabajar(desde, hasta) {
  if (desde > hasta) return new Map();

  const filas = await db('horarios')
    .whereBetween('fecha', [desde, hasta])
    .groupBy('empleado_id')
    .select('empleado_id')
    .sum({ minutos: 'minutos_planificados' });

  return new Map(filas.map((f) => [f.empleado_id, Number(f.minutos)]));
}

module.exports = { asistenciaDelPeriodo, indicadores, minutosPorTrabajar, TOLERANCIA_MINUTOS };
