const ExcelJS = require('exceljs');

const ErrorNegocio = require('./ErrorNegocio');

const MAX_FILAS_BUSQUEDA = 10;

const COLUMNAS = {
  empleadoId: { nombre: 'ID del Empleado', obligatoria: true },
  nombres: { nombre: 'Nombres', obligatoria: true },
  apellidos: { nombre: 'Apellidos', obligatoria: false },
  departamento: { nombre: 'Departamento', obligatoria: false },
  entrada: { nombre: 'Hora Entrada', obligatoria: true },
  salida: { nombre: 'Hora Salida', obligatoria: true },
  motivo: { nombre: 'Motivo de Aprobación', obligatoria: false },
  tipo: { nombre: 'Código de pago', obligatoria: true },
  estado: { nombre: 'Estado de aprobación', obligatoria: true },
  comentarios: { nombre: 'Comentarios de aprobación', obligatoria: false },
  aprobador: { nombre: 'Aprobador', obligatoria: false },
};

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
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

function buscarColumnas(fila) {
  const indices = {};

  for (let columna = 1; columna <= fila.cellCount; columna++) {
    const texto = normalizar(fila.getCell(columna).text);
    if (!texto) continue;

    for (const [campo, definicion] of Object.entries(COLUMNAS)) {
      if (indices[campo] === undefined && normalizar(definicion.nombre) === texto) {
        indices[campo] = columna;
      }
    }
  }

  const faltantes = Object.entries(COLUMNAS)
    .filter(([campo, definicion]) => definicion.obligatoria && indices[campo] === undefined)
    .map(([, definicion]) => definicion.nombre);

  return { indices, faltantes };
}

async function leerExcelPermisos(rutaArchivo) {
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

  const hoja = libro.worksheets[0];

  if (!hoja) {
    throw new ErrorNegocio('El archivo no contiene hojas de cálculo', 400, 'ARCHIVO_VACIO');
  }

  let filaEncabezados = null;
  let indices = null;
  let faltantes = [];

  const limite = Math.min(hoja.rowCount, MAX_FILAS_BUSQUEDA);

  for (let numeroFila = 1; numeroFila <= limite; numeroFila++) {
    const resultado = buscarColumnas(hoja.getRow(numeroFila));

    if (resultado.faltantes.length === 0) {
      filaEncabezados = numeroFila;
      indices = resultado.indices;
      break;
    }

    if (faltantes.length === 0 || resultado.faltantes.length < faltantes.length) {
      faltantes = resultado.faltantes;
    }
  }

  if (!filaEncabezados) {
    throw new ErrorNegocio(
      `El archivo no parece un reporte de permisos. Faltan las columnas: ${faltantes.join(', ')}`,
      400,
      'COLUMNAS_FALTANTES'
    );
  }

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

  if (filas.length === 0) {
    throw new ErrorNegocio(
      'El archivo no contiene solicitudes de permisos',
      400,
      'ARCHIVO_VACIO'
    );
  }

  return { nombreHoja: hoja.name, filaEncabezados, totalFilas: filas.length, filas };
}

module.exports = leerExcelPermisos;