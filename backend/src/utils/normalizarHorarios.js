const { z } = require('zod');

const { DIAS, COLUMNAS } = require('./leerExcelHorarios');
const { normalizarFecha } = require('./normalizarDatos');
const { texto, textoOpcional } = require('./normalizarSolicitudes');

// un tramo es "08:30 A 13:00" (también se acepta 08h30, 08.30 o un guion)
const TRAMO = /(\d{1,2})[:.h](\d{2})\s*(?:a|-)\s*(\d{1,2})[:.h](\d{2})/gi;
const SEPARADORES = /^[\s/;,y]*$/i;

const hora = z.string().regex(/^\d{2}:\d{2}$/);

const esquemaDia = z.object({
  fecha: z.string(),
  libre: z.boolean(),
  entrada1: hora.nullable(),
  salida1: hora.nullable(),
  entrada2: hora.nullable(),
  salida2: hora.nullable(),
  minutos: z.number().int().min(0),
});

const esquemaSemana = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'El nombre del colaborador es obligatorio').max(100),
  agencia: z.string().max(100).nullable(),
  dias: z.array(esquemaDia),
});

function aMinutos(horas, minutos) {
  const h = Number(horas);
  const m = Number(minutos);

  if (h > 23 || m > 59) throw new Error(`Hora inválida: ${horas}:${minutos}`);

  return h * 60 + m;
}

function aHora(total) {
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// convierte el texto de una celda en hasta dos tramos; null si la celda está vacía
function leerDia(valor, nombreDia) {
  const contenido = texto(valor);

  if (contenido === '') return null;
  if (contenido.toLowerCase() === 'libre') return { libre: true, tramos: [] };

  const tramos = [...contenido.matchAll(TRAMO)].map((m) => ({
    entrada: aMinutos(m[1], m[2]),
    salida: aMinutos(m[3], m[4]),
  }));

  if (tramos.length === 0 || !SEPARADORES.test(contenido.replace(TRAMO, ''))) {
    throw new Error(`${nombreDia}: horario no reconocido "${contenido}". Usa por ejemplo 08:30 A 13:00 / 14:00 A 18:00 o LIBRE`);
  }

  if (tramos.length > 2) {
    throw new Error(`${nombreDia}: solo se permiten dos tramos por día`);
  }

  for (const tramo of tramos) {
    if (tramo.salida <= tramo.entrada) {
      throw new Error(`${nombreDia}: la salida debe ser posterior a la entrada (${contenido})`);
    }
  }

  if (tramos.length === 2 && tramos[1].entrada < tramos[0].salida) {
    throw new Error(`${nombreDia}: el segundo tramo empieza antes de que termine el primero`);
  }

  return { libre: false, tramos };
}

function sumarDias(fechaIso, cantidad) {
  const fecha = new Date(`${fechaIso}T00:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + cantidad);
  return fecha.toISOString().slice(0, 10);
}

function lunesDeSemana(valor) {
  let fecha;

  try {
    fecha = normalizarFecha(valor);
  } catch {
    throw new Error(`Fecha de la semana inválida: "${texto(valor)}"`);
  }

  if (new Date(`${fecha}T00:00:00Z`).getUTCDay() !== 1) {
    throw new Error(`La semana debe empezar un lunes y el ${fecha} no lo es`);
  }

  return fecha;
}

function normalizarHorarioSemana(datos) {
  try {
    const lunes = lunesDeSemana(datos.semana);
    const dias = [];

    DIAS.forEach((nombreDia, indice) => {
      const dia = leerDia(datos[nombreDia], COLUMNAS[nombreDia].nombre);
      if (!dia) return;

      const [primero, segundo] = dia.tramos;

      dias.push({
        fecha: sumarDias(lunes, indice),
        libre: dia.libre,
        entrada1: primero ? aHora(primero.entrada) : null,
        salida1: primero ? aHora(primero.salida) : null,
        entrada2: segundo ? aHora(segundo.entrada) : null,
        salida2: segundo ? aHora(segundo.salida) : null,
        minutos: dia.tramos.reduce((suma, t) => suma + t.salida - t.entrada, 0),
      });
    });

    return esquemaSemana.parse({
      empleadoId: texto(datos.empleadoId),
      nombres: texto(datos.nombres),
      agencia: textoOpcional(datos.agencia),
      dias,
    });
  } catch (error) {
    const mensaje = error.issues?.[0]?.message ?? error.message;
    throw new Error(`Hoja ${datos.hoja}: ${mensaje}`);
  }
}

module.exports = { normalizarHorarioSemana, sumarDias };
