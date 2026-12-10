const { z } = require('zod');

const esquemaHoraExtra = z.object({
  empleadoId: z.string().regex(/^\d+$/, 'ID de empleado inválido'),
  nombres: z.string().min(1, 'Los nombres son obligatorios').max(100),
  departamento: z.string().nullable(),
  tipo: z.string().min(1, 'El código de pago es obligatorio').max(60),
  inicio: z.string(),
  fin: z.string(),
  minutos: z.number().int().positive('La hora de salida debe ser posterior a la de inicio'),
  razon: z.string().nullable(),
  estado: z.enum(['aprobado', 'rechazado', 'pendiente', 'revocado']),
  comentarios: z.string().nullable(),
  solicitadaEn: z.string().nullable(),
});

const ESTADOS = {
  aprobado: 'aprobado',
  rechazado: 'rechazado',
  pendiente: 'pendiente',
  revocar: 'revocado',
  revocado: 'revocado',
};

function sinTildes(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '');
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

function minutosEntre(inicio, fin) {
  const aMs = (f) => Date.parse(`${f.fecha}T${f.hora}Z`);
  return Math.round((aMs(fin) - aMs(inicio)) / 60000);
}

function unir(f) {
  return `${f.fecha} ${f.hora}`;
}

function normalizarHoraExtra(datos) {
  const inicio = fechaHora(datos.inicio, 'Hora de inicio');
  const fin = fechaHora(datos.fin, 'Hora de salida');

  const estado = ESTADOS[sinTildes(texto(datos.estado)).toLowerCase()];

  if (!estado) {
    throw new Error(`Estado de aprobación desconocido: "${texto(datos.estado)}"`);
  }

  const solicitada = textoOpcional(datos.solicitada);

  return esquemaHoraExtra.parse({
    empleadoId: texto(datos.empleadoId),
    nombres: texto(datos.nombres),
    departamento: textoOpcional(datos.departamento),
    tipo: texto(datos.tipo),
    inicio: unir(inicio),
    fin: unir(fin),
    minutos: minutosEntre(inicio, fin),
    razon: textoOpcional(datos.razon),
    estado,
    comentarios: textoOpcional(datos.comentarios),
    solicitadaEn: solicitada ? unir(fechaHora(datos.solicitada, 'Fecha de creación')) : null,
  });
}

module.exports = { normalizarHoraExtra };