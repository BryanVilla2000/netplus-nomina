const db = require('../config/db');
const ErrorNegocio = require('../utils/ErrorNegocio');

const DIAS_POR_PAGINA = 15;

async function listarEmpleados() {
  const filas = await db('empleados as e')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .leftJoin(
      db('marcaciones')
        .select('empleado_id')
        .count({ total: '*' })
        .max({ ultima: 'fecha_hora' })
        .groupBy('empleado_id')
        .as('m'),
      'm.empleado_id',
      'e.id'
    )
    .where('e.activo', true)
    .select(
      'e.id',
      'e.codigo_biometrico as codigo',
      'e.nombres',
      'e.apellidos',
      'd.nombre as departamento',
      db.raw('coalesce(m.total, 0) as total'),
      db.raw("to_char(m.ultima, 'YYYY-MM-DD') as ultima")
    )
    .orderBy(['e.nombres', 'e.apellidos']);

  return filas.map((f) => ({
    id: f.id,
    codigo: f.codigo,
    nombre: [f.nombres, f.apellidos].filter(Boolean).join(' '),
    departamento: f.departamento,
    totalMarcaciones: Number(f.total),
    ultimaMarcacion: f.ultima,
  }));
}

function filtrarRango(consulta, desde, hasta) {
  if (desde) consulta.whereRaw('fecha_hora >= ?::date', [desde]);
  if (hasta) consulta.whereRaw('fecha_hora < (?::date + 1)', [hasta]);
}

function minutosTrabajados(marcaciones) {
  if (marcaciones.length < 2 || marcaciones.length % 2 !== 0) return null;

  let segundos = 0;

  for (let i = 0; i < marcaciones.length; i += 2) {
    segundos += marcaciones[i + 1].segundos - marcaciones[i].segundos;
  }

  return Math.round(segundos / 60);
}

function estadoDelDia(cantidad) {
  if (cantidad % 2 !== 0) return 'incompleta';
  return cantidad >= 4 ? 'completa' : 'parcial';
}

async function marcacionesDeEmpleado(id, { desde, hasta, pagina }) {
  const empleado = await db('empleados as e')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .where('e.id', id)
    .select('e.id', 'e.codigo_biometrico as codigo', 'e.nombres', 'e.apellidos', 'd.nombre as departamento')
    .first();

  if (!empleado) throw new ErrorNegocio('El colaborador no existe', 404, 'EMPLEADO_NO_ENCONTRADO');

  const base = () => db('marcaciones').where({ empleado_id: id }).modify(filtrarRango, desde, hasta);

  const [{ dias: totalDias, marcaciones: totalMarcaciones }] = await base()
    .select(db.raw('count(distinct fecha_hora::date) as dias'), db.raw('count(*) as marcaciones'));

  const paginas = Math.max(1, Math.ceil(Number(totalDias) / DIAS_POR_PAGINA));
  const paginaActual = Math.min(pagina, paginas);

  const diasPagina = await base()
    .select(db.raw("to_char(fecha_hora::date, 'YYYY-MM-DD') as fecha"))
    .groupByRaw('fecha_hora::date')
    .orderByRaw('fecha_hora::date desc')
    .limit(DIAS_POR_PAGINA)
    .offset((paginaActual - 1) * DIAS_POR_PAGINA);

  const fechas = diasPagina.map((d) => d.fecha);

  const filas = fechas.length
    ? await db('marcaciones')
        .where({ empleado_id: id })
        .whereRaw('fecha_hora::date = any(?::date[])', [fechas])
        .select(
          db.raw("to_char(fecha_hora, 'YYYY-MM-DD') as fecha"),
          db.raw("to_char(fecha_hora, 'HH24:MI') as hora"),
          db.raw('extract(epoch from fecha_hora)::bigint as segundos'),
          'tipo_marcacion',
          'fuente_datos'
        )
        .orderBy('fecha_hora')
    : [];

  const dias = fechas.map((fecha) => {
    const delDia = filas
      .filter((f) => f.fecha === fecha)
      .map((f) => ({
        hora: f.hora,
        tipo: f.tipo_marcacion,
        fuente: f.fuente_datos,
        segundos: Number(f.segundos),
      }));

    return {
      fecha,
      marcaciones: delDia.map(({ hora, tipo, fuente }) => ({ hora, tipo, fuente })),
      minutosTrabajados: minutosTrabajados(delDia),
      estado: estadoDelDia(delDia.length),
    };
  });

  return {
    empleado: {
      id: empleado.id,
      codigo: empleado.codigo,
      nombre: [empleado.nombres, empleado.apellidos].filter(Boolean).join(' '),
      departamento: empleado.departamento,
    },
    resumen: { totalDias: Number(totalDias), totalMarcaciones: Number(totalMarcaciones) },
    paginacion: { pagina: paginaActual, totalPaginas: paginas, porPagina: DIAS_POR_PAGINA },
    dias,
  };
}

module.exports = { listarEmpleados, marcacionesDeEmpleado };