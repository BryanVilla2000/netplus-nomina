const ErrorNegocio = require('./ErrorNegocio');
const {
  abrirLibro,
  normalizar,
  valorSimple,
  ubicarEncabezados,
  leerFilas,
} = require('./leerExcelSolicitudes');

// planificación de horarios: una hoja por semana
//   fila 2: "Semana del" y en la celda de la derecha la fecha del lunes
//   fila 3: ID del Empleado | Colaborador | Agencia | Lunes ... Domingo
//   cada día: "08:30 A 13:00 / 14:00 A 18:00", un solo tramo o LIBRE
const MAX_FILAS_BUSQUEDA = 5;

const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

const COLUMNAS = {
  empleadoId: { nombre: 'ID del Empleado', obligatoria: true },
  nombres: { nombre: 'Colaborador', obligatoria: true },
  agencia: { nombre: 'Agencia', obligatoria: false },
  lunes: { nombre: 'Lunes', obligatoria: true },
  martes: { nombre: 'Martes', obligatoria: true },
  miercoles: { nombre: 'Miércoles', obligatoria: true },
  jueves: { nombre: 'Jueves', obligatoria: true },
  viernes: { nombre: 'Viernes', obligatoria: true },
  sabado: { nombre: 'Sábado', obligatoria: true },
  domingo: { nombre: 'Domingo', obligatoria: true },
};

// busca la celda "Semana del" y devuelve lo que haya a su derecha
function buscarSemana(hoja) {
  const limite = Math.min(hoja.rowCount, MAX_FILAS_BUSQUEDA);

  for (let numeroFila = 1; numeroFila <= limite; numeroFila++) {
    const fila = hoja.getRow(numeroFila);

    for (let columna = 1; columna < fila.cellCount; columna++) {
      if (normalizar(fila.getCell(columna).text).startsWith('semana del')) {
        return valorSimple(fila.getCell(columna + 1).value);
      }
    }
  }

  throw new ErrorNegocio(
    `La hoja «${hoja.name}» no indica la semana: falta la celda "Semana del" con la fecha del lunes`,
    400,
    'FORMATO_INVALIDO'
  );
}

async function leerExcelHorarios(rutaArchivo) {
  const libro = await abrirLibro(rutaArchivo);
  const hojas = libro.worksheets.filter((hoja) => hoja.rowCount > 0);

  if (hojas.length === 0) {
    throw new ErrorNegocio('El archivo no contiene hojas de cálculo', 400, 'ARCHIVO_VACIO');
  }

  const filas = [];

  for (const hoja of hojas) {
    const semana = buscarSemana(hoja);
    const { filaEncabezados, indices } = ubicarEncabezados(
      hoja,
      COLUMNAS,
      `horarios (hoja «${hoja.name}»)`
    );

    for (const fila of leerFilas(hoja, filaEncabezados, indices)) {
      filas.push({
        ...fila,
        datos: { ...fila.datos, hoja: hoja.name, semana },
        original: { Hoja: hoja.name, ...fila.original },
      });
    }
  }

  if (filas.length === 0) {
    throw new ErrorNegocio('El archivo no contiene horarios', 400, 'ARCHIVO_VACIO');
  }

  return { totalHojas: hojas.length, totalFilas: filas.length, filas };
}

module.exports = leerExcelHorarios;
module.exports.DIAS = DIAS;
module.exports.COLUMNAS = COLUMNAS;
