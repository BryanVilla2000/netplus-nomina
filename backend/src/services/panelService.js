const db = require('../config/db');

const TIPOS_SUPLEMENTARIAS = ['Hora Suplementaria'];
const TIPOS_EXTRAORDINARIAS = ['Horas extras'];
const HORAS_POR_DIA = 8;

function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

function sumarMeses(mes, cantidad) {
  const [anio, numero] = mes.split('-').map(Number);
  const indice = anio * 12 + (numero - 1) + cantidad;
  return `${Math.floor(indice / 12)}-${dosDigitos((indice % 12) + 1)}`;
}

function periodoDeMes(mes) {
  return {
    mes,
    desde: `${sumarMeses(mes, -1)}-21`,
    hasta: `${mes}-20`,
  };
}

function sumarDias(texto, cantidad) {
  const fecha = new Date(`${texto}T00:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + cantidad);
  return fecha.toISOString().slice(0, 10);
}

function esFinDeSemana(texto) {
  const dia = new Date(`${texto}T00:00:00Z`).getUTCDay();
  return dia === 0 || dia === 6;
}

async function hoyEcuador() {
  const { rows } = await db.raw(
    "select to_char((now() at time zone 'America/Guayaquil')::date, 'YYYY-MM-DD') as hoy"
  );

  return rows[0].hoy;
}

function mesDelPeriodoActual(hoy) {
  const mes = hoy.slice(0, 7);
  return Number(hoy.slice(8, 10)) <= 20 ? mes : sumarMeses(mes, 1);
}

async function diasLaborables(periodo) {
  const feriados = await db('feriados')
    .where({ activo: true })
    .select(db.raw("to_char(coalesce(fecha_trasladada, fecha_original), 'YYYY-MM-DD') as fecha"));

  const noLaborables = new Set(feriados.map((f) => f.fecha));
  const dias = new Set();

  for (let dia = periodo.desde; dia <= periodo.hasta; dia = sumarDias(dia, 1)) {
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

      for (let dia = desde; dia <= hasta; dia = sumarDias(dia, 1)) {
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

async function headcount() {
  const filas = await db('empleados as e')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .where('e.activo', true)
    .select(db.raw("coalesce(d.nombre, 'Sin departamento') as area"))
    .count({ total: '*' })
    .groupByRaw("coalesce(d.nombre, 'Sin departamento')")
    .orderByRaw('count(*) desc, 1');

  return filas.map((f) => ({ area: f.area, total: Number(f.total) }));
}

async function marcacionesIncompletas(periodo) {
  const { rows } = await db.raw(
    `select count(*) as total from (
       select 1 from marcaciones
       where fecha_hora >= ?::date and fecha_hora < (?::date + 1)
       group by empleado_id, fecha_hora::date
       having count(*) % 2 = 1
     ) dias`,
    [periodo.desde, periodo.hasta]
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

  const cargas = { marcaciones: null, permisos: null, horas_extra: null };

  for (const fila of filas) {
    if (fila.tipo in cargas) cargas[fila.tipo] = fila.cuando;
  }

  return cargas;
}

async function obtenerPanel(mesPedido) {
  const hoy = await hoyEcuador();
  const mesActual = mesDelPeriodoActual(hoy);
  const periodo = periodoDeMes(mesPedido ?? mesActual);

  const [laborables, areas] = await Promise.all([diasLaborables(periodo), headcount()]);
  const totalEmpleados = areas.reduce((suma, a) => suma + a.total, 0);

  const [extra, ausencias, incompletas, pendientesPermisos, conVacaciones, cargas] =
    await Promise.all([
      horasExtra(periodo),
      ausentismo(periodo, laborables, totalEmpleados),
      marcacionesIncompletas(periodo),
      permisosPendientes(periodo),
      colaboradoresConVacaciones(periodo),
      ultimasCargas(),
    ]);

  return {
    hoy,
    periodo: { ...periodo, esActual: periodo.mes === mesActual },
    cargas,
    horasExtra: extra,
    ausentismo: ausencias,
    atencion: {
      marcacionesIncompletas: incompletas,
      solicitudesPendientes: {
        permisos: pendientesPermisos,
        horasExtra: extra.pendientes,
        total: pendientesPermisos + extra.pendientes,
      },
      colaboradoresConVacaciones: conVacaciones,
    },
    headcount: areas,
    totalEmpleados,
  };
}

module.exports = { obtenerPanel };