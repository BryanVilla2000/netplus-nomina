// funciones compartidas por los normalizadores de permisos y de horas extra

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

function minutosEntre(inicio, fin) {
  const aMs = (f) => Date.parse(`${f.fecha}T${f.hora}Z`);
  return Math.round((aMs(fin) - aMs(inicio)) / 60000);
}

module.exports = { ESTADOS, sinTildes, texto, textoOpcional, fechaHora, minutosEntre };
