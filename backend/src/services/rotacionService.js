// Índice de rotación de personal.
// Z-BioTime no informa ingresos ni salidas, así que se deducen de las marcaciones:
// - ingreso: la persona marca por primera vez después de la primera semana con datos
// - salida: la persona deja de marcar por más de una semana y no tiene permisos ni vacaciones aprobadas
//   que expliquen esa ausencia
// Es una aproximación hasta que NETTplus defina cómo registrar las salidas.
const db = require('../config/db');
const { sumarDias } = require('../utils/periodo');

const DIAS_DE_GRACIA = 7;

async function movimientos() {
  const filas = await db('marcaciones as m')
    .join('empleados as e', 'e.id', 'm.empleado_id')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .groupBy('m.empleado_id', 'd.nombre')
    .select(
      'm.empleado_id',
      db.raw("coalesce(d.nombre, 'Sin departamento') as area"),
      db.raw("to_char(min(m.fecha_hora), 'YYYY-MM-DD') as primera"),
      db.raw("to_char(max(m.fecha_hora), 'YYYY-MM-DD') as ultima")
    );

  if (filas.length === 0) return [];

  const inicioDatos = filas.reduce((min, f) => (f.primera < min ? f.primera : min), filas[0].primera);
  const finDatos = filas.reduce((max, f) => (f.ultima > max ? f.ultima : max), filas[0].ultima);

  // ausencias justificadas que cubren el tiempo sin marcar
  const permisos = await db('permisos')
    .where('estado', 'aprobado')
    .where('fecha_fin', '>', db.raw('?::date', [inicioDatos]))
    .select(
      'empleado_id',
      db.raw("to_char(fecha_inicio, 'YYYY-MM-DD') as inicio"),
      db.raw("to_char(fecha_fin, 'YYYY-MM-DD') as fin")
    );

  const justificado = (empleadoId, desde, hasta) =>
    permisos.some((p) => p.empleado_id === empleadoId && p.inicio <= hasta && p.fin >= desde);

  return filas.map((f) => {
    const ingreso = f.primera >= sumarDias(inicioDatos, DIAS_DE_GRACIA) ? f.primera : null;
    const sinMarcar = f.ultima <= sumarDias(finDatos, -DIAS_DE_GRACIA);
    const salida =
      sinMarcar && !justificado(f.empleado_id, sumarDias(f.ultima, 1), finDatos) ? f.ultima : null;

    return { empleadoId: f.empleado_id, area: f.area, ingreso, salida };
  });
}

const redondear = (valor) => Math.round(valor * 10) / 10;

function indice(lista, { desde, hasta }) {
  const ingresos = lista.filter((m) => m.ingreso && m.ingreso >= desde && m.ingreso <= hasta).length;
  const salidas = lista.filter((m) => m.salida && m.salida >= desde && m.salida <= hasta).length;
  const alInicio = lista.filter(
    (m) => (!m.ingreso || m.ingreso < desde) && (!m.salida || m.salida >= desde)
  ).length;
  const alFinal = alInicio + ingresos - salidas;
  const promedio = (alInicio + alFinal) / 2;

  return {
    ingresos,
    salidas,
    personalPromedio: redondear(promedio),
    indice: promedio > 0 ? redondear(((ingresos + salidas) / 2 / promedio) * 100) : 0,
  };
}

// índice general y por área de un período, con la diferencia frente al período anterior
async function rotacion(periodo, anterior) {
  const lista = await movimientos();
  const general = indice(lista, periodo);
  const previo = indice(lista, anterior);

  const areas = [...new Set(lista.map((m) => m.area))]
    .map((area) => ({ area, ...indice(lista.filter((m) => m.area === area), periodo) }))
    .sort((a, b) => b.indice - a.indice || a.area.localeCompare(b.area));

  return {
    ...general,
    diferencia: redondear(general.indice - previo.indice),
    areas,
    // quién dejó de trabajar y desde cuándo, para no contarlo como ausente después
    bajas: new Map(lista.filter((m) => m.salida).map((m) => [m.empleadoId, m.salida])),
  };
}

module.exports = { rotacion };
