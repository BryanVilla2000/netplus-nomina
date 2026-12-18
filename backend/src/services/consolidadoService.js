// Consolidado por período de corte para Contabilidad: una fila por colaborador con sus horas extra
// aprobadas, el ausentismo aprobado (en horas), los días de vacaciones y las faltas a descontar.
const db = require('../config/db');
const { periodoDeMes, sumarMeses, recorrerDias, esFinDeSemana } = require('../utils/periodo');
const { rotacion } = require('./rotacionService');

const TIPOS_SUPLEMENTARIAS = ['Hora Suplementaria'];
const TIPOS_EXTRAORDINARIAS = ['Horas extras'];
const HORAS_POR_DIA = 8;
const EMPRESA = 'NECUSOFT';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'];

// "2026-12-08" → "8 de diciembre"
const fechaLarga = (fecha) => `${Number(fecha.slice(8, 10))} de ${MESES[Number(fecha.slice(5, 7)) - 1]}`;

function horasTexto(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')} min`;
}

function observaciones(fila) {
  const partes = [];
  const n = fila.faltas.length;
  if (n > 0) partes.push(`Descontar ${n} ${n === 1 ? 'día' : 'días'}: ${fila.faltas.map(fechaLarga).join(', ')}.`);
  if (fila.ausentismoNoAprobado > 0) partes.push(`${horasTexto(fila.ausentismoNoAprobado)} de permiso sin aprobar.`);
  return partes.join(' ');
}

async function consolidadoDelPeriodo(mes) {
  const periodo = periodoDeMes(mes);
  const desde = `${periodo.desde} 00:00:00`;
  const hastaExclusivo = db.raw('(?::date + 1)', [periodo.hasta]);

  const [empleados, extras, permisos, feriados, horarios, marcados, primeras, rot] = await Promise.all([
    db('empleados as e')
      .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
      .leftJoin('cargos as c', 'c.id', 'e.cargo_id')
      .where('e.activo', true)
      .select('e.id', 'e.codigo_biometrico as codigo', 'e.nombres', 'e.apellidos',
        'd.nombre as departamento', 'c.nombre as cargo'),
    db('horas_extra')
      .where('estado', 'aprobado')
      .where('inicio', '>=', desde)
      .where('inicio', '<', hastaExclusivo)
      .groupBy('empleado_id', 'tipo')
      .select('empleado_id', 'tipo')
      .sum({ minutos: 'minutos' }),
    db('permisos as p')
      .join('tipos_permisos as t', 't.id', 'p.tipo_permiso_id')
      .where('p.fecha_inicio', '<=', periodo.hasta)
      .where('p.fecha_fin', '>=', periodo.desde)
      .select('p.empleado_id', 'p.estado', 'p.minutos_solicitados',
        db.raw("lower(t.nombre) like 'vacaciones%' as es_vacaciones"),
        db.raw("to_char(p.fecha_inicio, 'YYYY-MM-DD') as inicio"),
        db.raw("to_char(p.fecha_fin, 'YYYY-MM-DD') as fin")),
    db('feriados')
      .where('activo', true)
      .select(db.raw("to_char(coalesce(fecha_trasladada, fecha_original), 'YYYY-MM-DD') as fecha")),
    db('horarios')
      .whereBetween('fecha', [periodo.desde, periodo.hasta])
      .select('empleado_id', 'libre', db.raw("to_char(fecha, 'YYYY-MM-DD') as fecha")),
    db('marcaciones')
      .where('fecha_hora', '>=', desde)
      .where('fecha_hora', '<', hastaExclusivo)
      .select(db.raw("distinct empleado_id, to_char(fecha_hora, 'YYYY-MM-DD') as fecha")),
    db('marcaciones')
      .groupBy('empleado_id')
      .select('empleado_id', db.raw("to_char(min(fecha_hora), 'YYYY-MM-DD') as primera"))
      .then((filas) => new Map(filas.map((f) => [f.empleado_id, f.primera]))),
    rotacion(periodo, periodoDeMes(sumarMeses(mes, -1))),
  ]);

  const noLaborables = new Set(feriados.map((f) => f.fecha));
  const laborable = (dia) => !esFinDeSemana(dia) && !noLaborables.has(dia);

  const filas = new Map(
    empleados.map((e) => [e.id, {
      ...e, suplementarias: 0, extraordinarias: 0, ausentismoAprobado: 0,
      ausentismoNoAprobado: 0, diasVacaciones: 0, faltas: [],
    }])
  );

  // horas extra aprobadas, separadas por tipo
  for (const x of extras) {
    const fila = filas.get(x.empleado_id);
    if (!fila) continue;
    if (TIPOS_SUPLEMENTARIAS.includes(x.tipo)) fila.suplementarias += Number(x.minutos);
    if (TIPOS_EXTRAORDINARIAS.includes(x.tipo)) fila.extraordinarias += Number(x.minutos);
  }

  // permisos: vacaciones en días, el resto en minutos; solo los aprobados justifican la ausencia
  const justificados = new Set();
  for (const p of permisos) {
    const fila = filas.get(p.empleado_id);
    if (!fila) continue;
    const inicio = p.inicio > periodo.desde ? p.inicio : periodo.desde;
    const fin = p.fin < periodo.hasta ? p.fin : periodo.hasta;
    const aprobado = p.estado === 'aprobado';

    if (aprobado) for (const dia of recorrerDias(inicio, fin)) justificados.add(`${p.empleado_id}|${dia}`);

    if (p.es_vacaciones) {
      if (aprobado) for (const dia of recorrerDias(inicio, fin)) if (laborable(dia)) fila.diasVacaciones++;
      continue;
    }

    let minutos = 0;
    if (p.minutos_solicitados !== null) {
      if (laborable(p.inicio)) minutos = Math.min(p.minutos_solicitados, HORAS_POR_DIA * 60);
    } else {
      for (const dia of recorrerDias(inicio, fin)) if (laborable(dia)) minutos += HORAS_POR_DIA * 60;
    }
    if (aprobado) fila.ausentismoAprobado += minutos;
    else if (p.estado === 'pendiente' || p.estado === 'rechazado') fila.ausentismoNoAprobado += minutos;
  }

  // faltas: días que debía trabajar, sin marcaciones y sin permiso aprobado.
  // Se usa el horario si está cargado; sin horarios ese día, se espera trabajo de lunes a viernes.
  const conMarcas = new Set(marcados.map((m) => `${m.empleado_id}|${m.fecha}`));
  const horarioDe = new Map(horarios.map((h) => [`${h.empleado_id}|${h.fecha}`, h]));
  const diasConHorarios = new Set(horarios.map((h) => h.fecha));
  const ultimoDia = marcados.reduce((max, m) => (m.fecha > max ? m.fecha : max), '');
  const hastaFaltas = ultimoDia < periodo.hasta ? ultimoDia : periodo.hasta;

  if (ultimoDia) {
    for (const fila of filas.values()) {
      const primera = primeras.get(fila.id);
      const baja = rot.bajas.get(fila.id);
      if (!primera) continue;

      for (const dia of recorrerDias(periodo.desde, hastaFaltas)) {
        const clave = `${fila.id}|${dia}`;
        if (dia < primera || (baja && dia > baja)) continue;
        if (noLaborables.has(dia) || conMarcas.has(clave) || justificados.has(clave)) continue;

        const horario = horarioDe.get(clave);
        const debiaTrabajar = horario ? !horario.libre : !diasConHorarios.has(dia) && laborable(dia);
        if (debiaTrabajar) fila.faltas.push(dia);
      }
    }
  }

  const lista = [...filas.values()]
    .map((f) => ({
      empleadoId: f.id,
      codigo: f.codigo,
      nombres: f.nombres,
      apellidos: f.apellidos,
      empresa: EMPRESA,
      departamento: f.departamento,
      cargo: f.cargo,
      suplementariasMinutos: f.suplementarias,
      extraordinariasMinutos: f.extraordinarias,
      nocturnasMinutos: 0,
      ausentismoMinutos: f.ausentismoAprobado,
      ausentismoNoAprobadoMinutos: f.ausentismoNoAprobado,
      diasVacaciones: f.diasVacaciones,
      faltas: f.faltas,
      observaciones: observaciones(f),
    }))
    .sort((a, b) => Number(a.codigo) - Number(b.codigo) || a.codigo.localeCompare(b.codigo));

  return { periodo, filas: lista };
}

module.exports = { consolidadoDelPeriodo };
