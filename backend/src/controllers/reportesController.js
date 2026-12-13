const { z } = require('zod');
const db = require('../config/db');
const ErrorNegocio = require('../utils/ErrorNegocio');
const marcacionesEsperadas = require('../utils/marcacionesEsperadas');

const esquemaDiario = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato AAAA-MM-DD').optional(),
  departamento: z.string().regex(/^\d+$/, 'Departamento inválido').optional(),
  buscar: z.string().trim().max(60).optional(),
});

function fechaValida(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

function filtrarEmpleados(consulta, { departamento, buscar }) {
  if (departamento) {
    consulta.where('e.departamento_id', Number(departamento));
  }

  if (buscar) {
    const texto = `%${buscar.replace(/[\\%_]/g, '\\$&')}%`;

    consulta.where((q) =>
      q.whereILike('e.codigo_biometrico', texto).orWhereILike('e.nombres', texto)
    );
  }
}

const RANGO_DEL_DIA = 'm.fecha_hora >= ?::date and m.fecha_hora < (?::date + 1)';

async function ultimaFechaConMarcaciones() {
  const fila = await db('marcaciones').max({ fecha: db.raw("fecha_hora::date") }).first();
  const fecha = fila?.fecha;
  if (!fecha) return null;
  const { rows } = await db.raw('select to_char(?::date, ?) as texto', [fecha, 'YYYY-MM-DD']);
  return rows[0].texto;
}

async function ayerEcuador() {
  const { rows } = await db.raw(
    "select to_char((now() at time zone 'America/Guayaquil')::date - 1, 'YYYY-MM-DD') as texto"
  );
  return rows[0].texto;
}

async function tipoDeDia(fecha) {
  const { rows } = await db.raw('select extract(isodow from ?::date)::int as dia', [fecha]);
  const feriado = await db('feriados')
    .where('activo', true)
    .whereRaw('coalesce(fecha_trasladada, fecha_original) = ?::date', [fecha])
    .first('nombre');

  if (feriado) return { tipo: 'feriado', detalle: feriado.nombre };
  if (rows[0].dia >= 6) return { tipo: 'fin_semana', detalle: null };
  return { tipo: 'laborable', detalle: null };
}

// estado de quien no marcó: el feriado manda; luego el horario (día libre o día de trabajo).
// Si ese día hay horarios cargados y la persona no tiene, no estaba trabajando (aún no entraba
// o ya salió): queda "sin horario" y no cuenta como posible falta.
// Sin horarios cargados ese día se usa el tipo de día.
function estadoSinMarcacion(tipoDia, horario, justificado, hayHorarios) {
  if (tipoDia === 'feriado') return 'feriado';
  if (horario?.libre) return 'libre';
  if (!horario && hayHorarios) return justificado ?? 'sin_horario';
  if (!horario && tipoDia !== 'laborable') return tipoDia;
  return justificado ?? 'sin_marcacion';
}

async function reporteDiario(req, res) {
  const datos = esquemaDiario.safeParse(req.query);

  if (!datos.success || (datos.data.fecha && !fechaValida(datos.data.fecha))) {
    throw new ErrorNegocio('Indica una fecha válida', 400, 'FECHA_INVALIDA');
  }

  const ultimaFecha = await ultimaFechaConMarcaciones();
  const fecha = datos.data.fecha ?? ultimaFecha ?? (await ayerEcuador());
  const filtros = { departamento: datos.data.departamento, buscar: datos.data.buscar };

  const marcaciones = await db('marcaciones as m')
    .join('empleados as e', 'e.id', 'm.empleado_id')
    .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
    .whereRaw(RANGO_DEL_DIA, [fecha, fecha])
    .modify((q) => filtrarEmpleados(q, filtros))
    .select(
      'e.id as empleado_id',
      'e.codigo_biometrico as codigo',
      'e.nombres',
      'd.nombre as departamento',
      db.raw("to_char(m.fecha_hora, 'HH24:MI') as hora"),
      db.raw('extract(epoch from m.fecha_hora)::bigint as segundos')
    )
    .orderBy([{ column: 'e.id' }, { column: 'm.fecha_hora' }]);

  const porEmpleado = new Map();

  for (const marca of marcaciones) {
    if (!porEmpleado.has(marca.empleado_id)) {
      porEmpleado.set(marca.empleado_id, {
        empleadoId: marca.empleado_id,
        codigo: marca.codigo,
        nombres: marca.nombres,
        departamento: marca.departamento,
        horas: [],
        segundos: [],
      });
    }

    const empleado = porEmpleado.get(marca.empleado_id);
    empleado.horas.push(marca.hora);
    empleado.segundos.push(Number(marca.segundos));
  }

  const dia = await tipoDeDia(fecha);

  // las marcaciones esperadas salen del horario de cada colaborador (2 por tramo);
  // sin horario cargado: 4 en día laborable y 2 en fin de semana o feriado
  const horarios = new Map(
    (await db('horarios').where({ fecha }).select('empleado_id', 'libre', 'entrada_1', 'entrada_2')).map((h) => [
      h.empleado_id,
      h,
    ])
  );
  const laborable = dia.tipo === 'laborable';
  const esperadasDe = (id) => marcacionesEsperadas(horarios.get(id), laborable);

  const filas = [];

  for (const e of porEmpleado.values()) {
    const cantidad = e.horas.length;

    // se suman las parejas entrada-salida; si sobra una marcación o faltan, el día queda incompleto
    let minutos = 0;
    for (let i = 0; i + 1 < cantidad; i += 2) {
      minutos += Math.round((e.segundos[i + 1] - e.segundos[i]) / 60);
    }

    filas.push({
      empleadoId: e.empleadoId,
      codigo: e.codigo,
      nombres: e.nombres,
      departamento: e.departamento,
      entrada: e.horas[0],
      salida: cantidad >= 2 ? e.horas[cantidad - 1] : null,
      minutosTrabajados: cantidad >= 2 ? minutos : null,
      marcaciones: cantidad,
      esperadas: esperadasDe(e.empleadoId),
      estado: cantidad % 2 === 0 && cantidad >= esperadasDe(e.empleadoId) ? 'presente' : 'incompleta',
    });
  }

  const justificados = new Map();
  const permisos = await db('permisos as p')
    .join('tipos_permisos as t', 't.id', 'p.tipo_permiso_id')
    .where('p.estado', 'aprobado')
    .whereRaw('?::date between p.fecha_inicio and p.fecha_fin', [fecha])
    .select('p.empleado_id', db.raw("lower(t.nombre) like 'vacaciones%' as es_vacaciones"));

  for (const p of permisos) {
    if (!justificados.has(p.empleado_id) || p.es_vacaciones) {
      justificados.set(p.empleado_id, p.es_vacaciones ? 'vacaciones' : 'permiso');
    }
  }

  const hayDatos = await db('marcaciones as m').whereRaw(RANGO_DEL_DIA, [fecha, fecha]).first('m.id');

  const sinMarcacion = hayDatos
    ? await db('empleados as e')
        .leftJoin('departamentos as d', 'd.id', 'e.departamento_id')
        .where('e.activo', true)
        .whereNotExists(function () {
          this.select(db.raw('1'))
            .from('marcaciones as m')
            .whereRaw('m.empleado_id = e.id')
            .whereRaw(RANGO_DEL_DIA, [fecha, fecha]);
        })
        .modify((q) => filtrarEmpleados(q, filtros))
        .select('e.id as empleado_id', 'e.codigo_biometrico as codigo', 'e.nombres', 'd.nombre as departamento')
    : [];

  for (const e of sinMarcacion) {
    filas.push({
      empleadoId: e.empleado_id,
      codigo: e.codigo,
      nombres: e.nombres,
      departamento: e.departamento,
      entrada: null,
      salida: null,
      minutosTrabajados: null,
      marcaciones: 0,
      esperadas: esperadasDe(e.empleado_id),
      estado: estadoSinMarcacion(
        dia.tipo,
        horarios.get(e.empleado_id),
        justificados.get(e.empleado_id),
        horarios.size > 0
      ),
      detalle: dia.tipo === 'feriado' ? dia.detalle : null,
    });
  }

  filas.sort((a, b) => Number(a.codigo) - Number(b.codigo));

  const departamentos = await db('departamentos').select('id', 'nombre').orderBy('nombre');

  const conMarcacion = filas.filter((f) => f.estado === 'presente' || f.estado === 'incompleta').length;
  const posiblesFaltas = filas.filter((f) => f.estado === 'sin_marcacion').length;

  res.json({
    ok: true,
    fecha,
    ultimaFecha,
    hayMarcaciones: Boolean(hayDatos),
    tipoDia: dia.tipo,
    resumen: {
      conMarcacion,
      justificadas: filas.filter((f) => f.estado === 'permiso' || f.estado === 'vacaciones').length,
      diaNoLaborable: filas.filter((f) => f.estado === 'feriado' || f.estado === 'fin_semana').length,
      sinMarcacion: posiblesFaltas,
      incompletas: filas.filter((f) => f.estado === 'incompleta').length,
    },
    filas,
    departamentos,
  });
}

module.exports = { reporteDiario };