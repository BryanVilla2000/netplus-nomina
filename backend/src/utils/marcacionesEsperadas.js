// cuántas marcaciones se esperan en un día: 2 por cada tramo del horario planificado
// (4 con almuerzo, 2 en una jornada continua o de medio tiempo); sin horario cargado
// se usa la regla general: 4 en día laborable y 2 en fin de semana o feriado
function marcacionesEsperadas(horario, laborable) {
  if (horario && !horario.libre && horario.entrada_1) return horario.entrada_2 ? 4 : 2;
  return laborable ? 4 : 2;
}

module.exports = marcacionesEsperadas;
