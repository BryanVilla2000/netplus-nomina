// fechas del período de corte de nómina (del 21 de un mes al 20 del siguiente).
// Todas las fechas viajan como texto AAAA-MM-DD; dayjs hace las cuentas.
const dayjs = require('dayjs');

const FORMATO = 'YYYY-MM-DD';

const sumarDias = (fecha, dias) => dayjs(fecha).add(dias, 'day').format(FORMATO);

const diasEntre = (desde, hasta) => dayjs(hasta).diff(dayjs(desde), 'day');

const esFinDeSemana = (fecha) => [0, 6].includes(dayjs(fecha).day());

// 'AAAA-MM' del mes en que termina un período
const sumarMeses = (mes, cantidad) => dayjs(`${mes}-01`).add(cantidad, 'month').format('YYYY-MM');

function periodoDeMes(mes) {
  return { mes, desde: `${sumarMeses(mes, -1)}-21`, hasta: `${mes}-20` };
}

// el período al que pertenece una fecha: del 21 en adelante ya cuenta para el mes siguiente
function mesDelPeriodo(fecha) {
  const dia = dayjs(fecha);
  return (dia.date() <= 20 ? dia : dia.add(1, 'month')).format('YYYY-MM');
}

function* recorrerDias(desde, hasta) {
  for (let dia = dayjs(desde); !dia.isAfter(dayjs(hasta)); dia = dia.add(1, 'day')) {
    yield dia.format(FORMATO);
  }
}

module.exports = {
  sumarDias,
  diasEntre,
  esFinDeSemana,
  sumarMeses,
  periodoDeMes,
  mesDelPeriodo,
  recorrerDias,
};
