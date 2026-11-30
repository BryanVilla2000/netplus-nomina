const { z } = require('zod');

const esquemaPermiso = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'Los nombres son obligatorios').max(100),
  apellidos: z.string().max(100).nullable(),
  departamento: z.string().nullable(),
  tipoCodigo: z.string().min(1, 'El código de pago es obligatorio').max(40),
  tipoNombre: z.string().min(1).max(100),
  fechaInicio: z.string(),
  horaInicio: z.string(),
  fechaFin: z.string(),
  horaFin: z.string(),
  minutos: z.number().int().nullable(),
  motivo: z.string().nullable(),
  comentarios: z.string().nullable(),
  estado: z.enum(['aprobado', 'rechazado', 'pendiente', 'revocado']),
  aprobador: z.string().max(150).nullable(),
});

const ESTADOS = {
  aprobado: 'aprobado',
  rechazado: 'rechazado',
  pendiente: 'pendiente',
  revocar: 'revocado',
  revocado: 'revocado',
};

function sinTildes(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function texto(valor) {
  if (valor === null || valor === undefined) return '';
  return String(valor).replace(/\s+/g, ' ').trim();
}

function textoOpcional(valor) {
  const resultado = texto(valor);
  return resultado === '' ? null : resultado;
}

function dosDigitos(numero) {
  return String(numero).padStart(2, '0');
}

function fechaHora(valor, campo) {
  let anio;
  let mes;
  let dia;
  let horas;
  let minutos;
  let segundos;

  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    anio = valor.getUTCFullYear();
    mes = valor.getUTCMonth() + 1;
    dia = valor.getUTCDate();
    horas = valor.getUTCHours();
    minutos = valor.getUTCMinutes();
    segundos = valor.getUTCSeconds();
  } else {
    const cadena = texto(valor);
    const iso = cadena.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
    const latino = cadena.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);

    if (iso) {
      [, anio, mes, dia, horas, minutos, segundos] = iso;
    } else if (latino) {
      [, dia, mes, anio, horas, minutos, segundos] = latino;
    } else {
      throw new Error(`${campo} inválida: "${cadena}"`);
    }

    anio = Number(anio);
    mes = Number(mes);
    dia = Number(dia);
    horas = Number(horas);
    minutos = Number(minutos);
    segundos = Number(segundos || 0);
  }

  const comprobacion = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    comprobacion.getUTCFullYear() !== anio ||
    comprobacion.getUTCMonth() !== mes - 1 ||
    comprobacion.getUTCDate() !== dia ||
    horas > 23 ||
    minutos > 59 ||
    segundos > 59
  ) {
    throw new Error(`${campo} inválida`);
  }

  return {
    fecha: `${anio}-${dosDigitos(mes)}-${dosDigitos(dia)}`,
    hora: `${dosDigitos(horas)}:${dosDigitos(minutos)}:${dosDigitos(segundos)}`,
  };
}

function codigoDeTipo(nombre) {
  return sinTildes(nombre)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

function minutosEntre(inicio, fin) {
  const aMs = (f) => Date.parse(`${f.fecha}T${f.hora}Z`);
  return Math.round((aMs(fin) - aMs(inicio)) / 60000);
}

function normalizarPermiso(datos) {
  const inicio = fechaHora(datos.entrada, 'Hora de entrada');
  const fin = fechaHora(datos.salida, 'Hora de salida');

  const diferencia = minutosEntre(inicio, fin);

  if (diferencia < 0) {
    throw new Error('La hora de salida es anterior a la hora de entrada');
  }

  const estadoOriginal = sinTildes(texto(datos.estado)).toLowerCase();
  const estado = ESTADOS[estadoOriginal];

  if (!estado) {
    throw new Error(`Estado de aprobación desconocido: "${texto(datos.estado)}"`);
  }

  const tipoNombre = texto(datos.tipo);

  const apellidos = textoOpcional(datos.apellidos);

  return esquemaPermiso.parse({
    empleadoId: texto(datos.empleadoId),
    nombres: texto(datos.nombres),
    apellidos: apellidos && /^[.\s]*$/.test(apellidos) ? null : apellidos,
    departamento: textoOpcional(datos.departamento),
    tipoCodigo: codigoDeTipo(tipoNombre),
    tipoNombre,
    fechaInicio: inicio.fecha,
    horaInicio: inicio.hora,
    fechaFin: fin.fecha,
    horaFin: fin.hora,
    minutos: inicio.fecha === fin.fecha ? diferencia : null,
    motivo: textoOpcional(datos.motivo),
    comentarios: textoOpcional(datos.comentarios),
    estado,
    aprobador: textoOpcional(datos.aprobador),
  });
}

module.exports = { normalizarPermiso };