const db = require('../config/db');
const {
  sumarDias,
  esFinDeSemana,
  sumarMeses,
  periodoDeMes,
  mesDelPeriodo,
  recorrerDias,
} = require('../utils/periodo');
const {
  asistenciaDelPeriodo,
  indicadores,
  minutosPorTrabajar,
  TOLERANCIA_MINUTOS,
} = require('./asistenciaService');
const { rotacion } = require('./rotacionService');

const TIPOS_SUPLEMENTARIAS = ['Hora Suplementaria'];
const TIPOS_EXTRAORDINARIAS = ['Horas extras'];
const HORAS_POR_DIA = 8;

async function hoyEcuador() {
  const { rows } = await db.raw(
    "select to_char((now() at time zone 'America/Guayaquil')::date, 'YYYY-MM-DD') as hoy"
  );

  return rows[0].hoy;
}

async function diasLaborables(periodo) {
  const feriados = await db('feriados')
    .where({ activo: true })
    .select(db.raw("to_char(coalesce(fecha_trasladada, fecha_original), 'YYYY-MM-DD') as fecha"));

  const noLaborables = new Set(feriados.map((f) => f.fecha));
  const dias = new Set();

  for (const dia of recorrerDias(periodo.desde, periodo.hasta)) {
    if (!esFinDeSemana(dia) && !noLaborables.has(dia)) dias.add(dia);
  }

  return dias;
}

async function horasExtra(periodo) {
  const filas = await db('horas_extra')
    .where('inicio', '>=', `${periodo.desde} 00:00:00`)
    .where('inicio', '<', db.raw('(?::date + 1)', [periodo.hasta]))
    .select('tipo', 'estado')
    .sum({ minutos: 'minutos' })
    .count({ solicitudes: '*' })
    .groupBy('tipo', 'estado');

  const resumen = {
    suplementariasMinutos: 0,
    extraordinariasMinutos: 0,
    pendientes: 0,
    solicitudes: 0,
    solicitudesAprobadas: 0,
  };

  for (const fila of filas) {
    const minutos = Number(fila.minutos);
    const solicitudes = Number(fila.solicitudes);

    resumen.solicitudes += solicitudes;

    if (fila.estado === 'pendiente') resumen.pendientes += solicitudes;

    if (fila.estado !== 'aprobado') continue;

    resumen.solicitudesAprobadas += solicitudes;

    if (TIPOS_SUPLEMENTARIAS.includes(fila.tipo)) resumen.suplementariasMinutos += minutos;
    if (TIPOS_EXTRAORDINARIAS.includes(fila.tipo)) resumen.extraordinariasMinutos += minutos;
  }

  resumen.aprobadasMinutos = resumen.suplementariasMinutos + resumen.extraordinariasMinutos;

  return resumen;
}

function redondear(valor) {
  return Math.round(valor * 10) / 10;
}

async function ausentismo(periodo, laborables, totalEmpleados) {
  const filas = await db('permisos as p')
    .join('tipos_permisos as t', 't.id', 'p.tipo_permiso_id')
    .whereRaw("lower(t.nombre) not like 'vacaciones%'")
    .where('p.fecha_inicio', '<=', periodo.hasta)
    .where('p.fecha_fin', '>=', periodo.desde)
    .select(
      'p.estado',
      'p.minutos_solicitados',
      db.raw("to_char(p.fecha_inicio, 'YYYY-MM-DD') as inicio"),
      db.raw("to_char(p.fecha_fin, 'YYYY-MM-DD') as fin")
    );

  let aprobadas = 0;
  let noAprobadas = 0;

  for (const fila of filas) {
    let horas = 0;

    if (fila.minutos_solicitados !== null) {
      if (laborables.has(fila.inicio)) {
        horas = Math.min(fila.minutos_solicitados / 60, HORAS_POR_DIA);
      }
    } else {
      const desde = fila.inicio > periodo.desde ? fila.inicio : periodo.desde;
      const hasta = fila.fin < periodo.hasta ? fila.fin : periodo.hasta;

      for (const dia of recorrerDias(desde, hasta)) {
        if (laborables.has(dia)) horas += HORAS_POR_DIA;
      }
    }

    if (fila.estado === 'aprobado') aprobadas += horas;
    else noAprobadas += horas;
  }

  const disponibles = totalEmpleados * laborables.size * HORAS_POR_DIA;
  const porcentaje = (horas) => (disponibles > 0 ? redondear((horas / disponibles) * 100) : 0);

  return {
    aprobadoPct: porcentaje(aprobadas),
    noAprobadoPct: porcentaje(noAprobadas),
    aprobadoHoras: redondear(aprobadas),
    noAprobadoHoras: redondear(noAprobadas),
    diasLaborables: laborables.size,
  };
}

// personal activo por área; no cuenta a quien ya dejó de trabajar
async function headcount(bajas) {
  const filas = await db('empleados as e')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .where('e.activo', true)
    .whereNotIn('e.id', [...bajas.keys()])
    .select(db.raw("coalesce(d.nombre, 'Sin departamento') as area"))
    .count({ total: '*' })
    .groupByRaw("coalesce(d.nombre, 'Sin departamento')")
    .orderByRaw('count(*) desc, 1');

  return filas.map((f) => ({ area: f.area, total: Number(f.total) }));
}

// un día queda incompleto si sobra una marcación o si no llega a las esperadas por su horario
// (2 por tramo); sin horario cargado: 4 en día laborable y 2 en fin de semana o feriado
async function marcacionesIncompletas(periodo, laborables) {
  const { rows } = await db.raw(
    `select count(*) as total from (
       select 1 from marcaciones m
       left join horarios h on h.empleado_id = m.empleado_id and h.fecha = m.fecha_hora::date
       where m.fecha_hora >= ?::date and m.fecha_hora < (?::date + 1)
       group by m.empleado_id, m.fecha_hora::date, h.libre, h.entrada_1, h.entrada_2
       having count(*) % 2 = 1
           or count(*) < case
                when h.entrada_2 is not null and not h.libre then 4
                when h.entrada_1 is not null and not h.libre then 2
                when m.fecha_hora::date = any(?::date[]) then 4
                else 2
              end
     ) dias`,
    [periodo.desde, periodo.hasta, [...laborables]]
  );

  return Number(rows[0].total);
}

async function permisosPendientes(periodo) {
  const [{ total }] = await db('permisos')
    .where({ estado: 'pendiente' })
    .where('fecha_inicio', '<=', periodo.hasta)
    .where('fecha_fin', '>=', periodo.desde)
    .count({ total: '*' });

  return Number(total);
}

async function colaboradoresConVacaciones(periodo) {
  const [{ total }] = await db('permisos as p')
    .join('tipos_permisos as t', 't.id', 'p.tipo_permiso_id')
    .whereRaw("lower(t.nombre) like 'vacaciones%'")
    .where('p.estado', 'aprobado')
    .where('p.fecha_inicio', '<=', periodo.hasta)
    .where('p.fecha_fin', '>=', periodo.desde)
    .countDistinct({ total: 'p.empleado_id' });

  return Number(total);
}

async function ultimasCargas() {
  const filas = await db('importaciones')
    .whereIn('estado', ['completada', 'completada_con_errores'])
    .select('tipo')
    .max({ cuando: 'creado_en' })
    .groupBy('tipo');

  const cargas = { marcaciones: null, permisos: null, horas_extra: null, horarios: null };

  for (const fila of filas) {
    if (fila.tipo in cargas) cargas[fila.tipo] = fila.cuando;
  }

  return cargas;
}

// primer y último día con marcaciones cargadas: fuera de ese rango no se puede evaluar asistencia
async function rangoConDatos() {
  const { rows } = await db.raw(
    `select to_char(min(fecha_hora), 'YYYY-MM-DD') as primero,
            to_char(max(fecha_hora), 'YYYY-MM-DD') as ultimo
       from marcaciones`
  );
  return rows[0];
}

// meta del período: 160 horas, o las horas planificadas si su jornada es más corta (medio tiempo)
const HORAS_MINIMAS = 160;

async function empleadosConNombre(ids) {
  const filas = await db('empleados as e')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .whereIn('e.id', ids)
    .select(
      'e.id',
      'e.codigo_biometrico',
      db.raw("trim(concat_ws(' ', e.nombres, e.apellidos)) as nombre"),
      db.raw("coalesce(d.nombre, 'Sin departamento') as area")
    );
  return new Map(filas.map((f) => [f.id, f]));
}

// asistencia, puntualidad, atrasos y colaboradores bajo las 160 horas del período
async function asistencia(periodo, anterior, bajas, datos, hoy) {
  const { primero, ultimo: ultimoDia } = datos;
  const hayHorarios = await db('horarios')
    .whereBetween('fecha', [periodo.desde, periodo.hasta])
    .first('id');

  if (!hayHorarios || !ultimoDia || ultimoDia < periodo.desde) {
    return { disponible: false };
  }

  const corte = (p) => ({
    desde: primero > p.desde ? primero : p.desde,
    hasta: ultimoDia < p.hasta ? ultimoDia : p.hasta,
  });
  const conDatos = (p) => corte(p).desde <= corte(p).hasta;
  const [actual, previo, pendiente, planificado] = await Promise.all([
    asistenciaDelPeriodo(corte(periodo), bajas),
    conDatos(anterior) ? asistenciaDelPeriodo(corte(anterior), bajas) : [],
    minutosPorTrabajar(sumarDias(corte(periodo).hasta, 1), periodo.hasta),
    minutosPorTrabajar(periodo.desde, periodo.hasta),
  ]);

  const ahora = indicadores(actual);
  const antes = indicadores(previo);
  const diferencia = (a, b) => (a === null || b === null ? null : Math.round((a - b) * 10) / 10);

  // con el período abierto se proyecta: lo trabajado más lo que aún tiene planificado
  const cerrado = hoy > periodo.hasta;
  const bajoMinimo = actual.filter(
    (r) =>
      r.planificados > 0 &&
      r.minutosTrabajados + (cerrado ? 0 : (pendiente.get(r.empleadoId) ?? 0)) <
        Math.min(HORAS_MINIMAS * 60, planificado.get(r.empleadoId) ?? 0)
  );

  const masAtrasados = actual
    .filter((r) => r.atrasos > 0)
    .sort((a, b) => b.minutosAtraso - a.minutosAtraso || b.atrasos - a.atrasos)
    .slice(0, 5);
  const nombres = await empleadosConNombre(masAtrasados.map((r) => r.empleadoId));

  return {
    disponible: true,
    toleranciaMinutos: TOLERANCIA_MINUTOS,
    hasta: corte(periodo).hasta,
    asistenciaPct: ahora.asistenciaPct,
    asistenciaDiferencia: diferencia(ahora.asistenciaPct, antes.asistenciaPct),
    puntualidadPct: ahora.puntualidadPct,
    puntualidadDiferencia: diferencia(ahora.puntualidadPct, antes.puntualidadPct),
    atrasos: { cantidad: ahora.atrasos, minutos: ahora.minutosAtraso },
    masAtrasados: masAtrasados.map((r) => {
      const e = nombres.get(r.empleadoId);
      return {
        empleadoId: r.empleadoId,
        codigo: e.codigo_biometrico,
        nombre: e.nombre,
        area: e.area,
        atrasos: r.atrasos,
        minutos: r.minutosAtraso,
      };
    }),
    menosDe160: { total: bajoMinimo.length, cerrado },
  };
}

async function obtenerPanel(mesPedido) {
  const hoy = await hoyEcuador();
  const mesActual = mesDelPeriodo(hoy);
  const periodo = periodoDeMes(mesPedido ?? mesActual);
  const anterior = periodoDeMes(sumarMeses(periodo.mes, -1));

  const [laborables, rotacionPersonal, datos] = await Promise.all([
    diasLaborables(periodo),
    rotacion(periodo, anterior),
    rangoConDatos(),
  ]);
  const { bajas, ...indiceRotacion } = rotacionPersonal;
  const areas = await headcount(bajas);
  const totalEmpleados = areas.reduce((suma, a) => suma + a.total, 0);

  const [extra, ausencias, incompletas, pendientesPermisos, conVacaciones, cargas, puntualidad] =
    await Promise.all([
      horasExtra(periodo),
      ausentismo(periodo, laborables, totalEmpleados),
      marcacionesIncompletas(periodo, laborables),
      permisosPendientes(periodo),
      colaboradoresConVacaciones(periodo),
      ultimasCargas(),
      asistencia(periodo, anterior, bajas, datos, hoy),
    ]);

  return {
    hoy,
    periodo: { ...periodo, esActual: periodo.mes === mesActual },
    cargas,
    horasExtra: extra,
    ausentismo: ausencias,
    asistencia: puntualidad,
    rotacion: indiceRotacion,
    atencion: {
      marcacionesIncompletas: incompletas,
      solicitudesPendientes: {
        permisos: pendientesPermisos,
        horasExtra: extra.pendientes,
        total: pendientesPermisos + extra.pendientes,
      },
      colaboradoresConVacaciones: conVacaciones,
      menosDe160: puntualidad.disponible ? puntualidad.menosDe160 : null,
      atrasos: puntualidad.disponible ? puntualidad.atrasos : null,
    },
    headcount: areas,
    totalEmpleados,
  };
}

module.exports = { obtenerPanel };
