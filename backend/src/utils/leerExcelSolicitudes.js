const ExcelJS = require('exceljs');

const ErrorNegocio = require('./ErrorNegocio');

// los reportes de permisos y de horas extra de Z-BioTime tienen la misma forma:
// un título, una fila de encabezados y una solicitud por fila
const MAX_FILAS_BUSQUEDA = 10;

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function valorSimple(valor) {
  if (valor === null || valor === undefined) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor === 'object') {
    if (valor.result !== undefined) return valorSimple(valor.result);
    if (valor.richText) return valor.richText.map((parte) => parte.text).join('');
    if (valor.text !== undefined) return String(valor.text);
  }
  return valor;
}

function buscarColumnas(fila, columnas) {
  const indices = {};

  for (let columna = 1; columna <= fila.cellCount; columna++) {
    const texto = normalizar(fila.getCell(columna).text);
    if (!texto) continue;

    for (const [campo, definicion] of Object.entries(columnas)) {
      if (indices[campo] === undefined && normalizar(definicion.nombre) === texto) {
        indices[campo] = columna;
      }
    }
  }

  const faltantes = Object.entries(columnas)
    .filter(([campo, definicion]) => definicion.obligatoria && indices[campo] === undefined)
    .map(([, definicion]) => definicion.nombre);

  return { indices, faltantes };
}

async function abrirLibro(rutaArchivo) {
  const libro = new ExcelJS.Workbook();

  try {
    await libro.xlsx.readFile(rutaArchivo);
  } catch {
    throw new ErrorNegocio(
      'No se pudo leer el archivo. Verifica que sea un Excel (.xlsx) válido',
      400,
      'ARCHIVO_INVALIDO'
    );
  }

  return libro;
}

async function abrirPrimeraHoja(rutaArchivo) {
  const libro = await abrirLibro(rutaArchivo);
  const hoja = libro.worksheets[0];

  if (!hoja) {
    throw new ErrorNegocio('El archivo no contiene hojas de cálculo', 400, 'ARCHIVO_VACIO');
  }

  return hoja;
}

function ubicarEncabezados(hoja, columnas, reporte) {
  let faltantes = [];
  const limite = Math.min(hoja.rowCount, MAX_FILAS_BUSQUEDA);

  for (let numeroFila = 1; numeroFila <= limite; numeroFila++) {
    const resultado = buscarColumnas(hoja.getRow(numeroFila), columnas);

    if (resultado.faltantes.length === 0) {
      return { filaEncabezados: numeroFila, indices: resultado.indices };
    }

    if (faltantes.length === 0 || resultado.faltantes.length < faltantes.length) {
      faltantes = resultado.faltantes;
    }
  }

  throw new ErrorNegocio(
    `El archivo no parece un reporte de ${reporte}. Faltan las columnas: ${faltantes.join(', ')}`,
    400,
    'COLUMNAS_FALTANTES'
  );
}

// filas con datos debajo de los encabezados; original guarda la fila tal como vino
function leerFilas(hoja, filaEncabezados, indices) {
  const encabezados = hoja.getRow(filaEncabezados);
  const filas = [];

  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila <= filaEncabezados) return;

    const datos = {};
    const original = {};
    let tieneDatos = false;

    for (const [campo, columna] of Object.entries(indices)) {
      datos[campo] = valorSimple(fila.getCell(columna).value);
      original[String(encabezados.getCell(columna).text).trim()] =
        datos[campo] instanceof Date ? datos[campo].toISOString() : datos[campo];

      if (datos[campo] !== null && datos[campo] !== '') tieneDatos = true;
    }

    if (tieneDatos) filas.push({ numeroFila, datos, original });
  });

  return filas;
}

// columnas: { campo: { nombre, obligatoria } }
// reporte: "permisos" o "horas extra", para los mensajes de error
async function leerExcelSolicitudes(rutaArchivo, columnas, reporte) {
  const hoja = await abrirPrimeraHoja(rutaArchivo);
  const { filaEncabezados, indices } = ubicarEncabezados(hoja, columnas, reporte);
  const filas = leerFilas(hoja, filaEncabezados, indices);

  if (filas.length === 0) {
    throw new ErrorNegocio(
      `El archivo no contiene solicitudes de ${reporte}`,
      400,
      'ARCHIVO_VACIO'
    );
  }

  return { nombreHoja: hoja.name, filaEncabezados, totalFilas: filas.length, filas };
}

module.exports = leerExcelSolicitudes;

// piezas que también usa el lector de horarios
Object.assign(module.exports, { abrirLibro, normalizar, valorSimple, ubicarEncabezados, leerFilas });
