const ExcelJS = require('exceljs');

const ErrorNegocio = require('./ErrorNegocio');
const {
  CAMPOS_EMPLEADO,
  COLUMNAS_MARCACION,
  validarColumnas,
  nombreCanonico,
} = require('../validators/marcacionesValidator');

// el reporte de biotime trae una hoja por empleado, sus datos van en la fila 2
const MAX_FILAS_BUSQUEDA = 10;

const normalizar = (texto) => String(texto ?? '').trim().toLowerCase();

const textoCelda = (fila, columna) =>
  String(fila.getCell(columna).text ?? '').trim();

function valoresFila(fila) {
  const valores = [];

  for (let columna = 1; columna <= fila.cellCount; columna++) {
    valores.push(textoCelda(fila, columna));
  }

  return valores;
}

// se corta antes de cada clave por si el nombre o el departamento tiene comas
function leerDatosEmpleado(texto) {
  if (!/^\s*id del empleado\s*:/i.test(texto)) return null;

  const etiquetas = CAMPOS_EMPLEADO.slice(1)
    .map((campo) => campo.replace(/\s+/g, '\\s+'))
    .join('|');

  const partes = texto.split(new RegExp(`,(?=\\s*(?:${etiquetas})\\s*:)`, 'i'));
  const datos = {};

  for (const parte of partes) {
    const separador = parte.indexOf(':');
    if (separador === -1) continue;

    const clave = parte.slice(0, separador).trim();
    const campo = CAMPOS_EMPLEADO.find((c) => normalizar(c) === normalizar(clave));

    if (campo) {
      datos[campo] = parte.slice(separador + 1).trim();
    }
  }

  const faltantes = CAMPOS_EMPLEADO.filter((campo) => !datos[campo]);

  return { datos, faltantes };
}

function hojaVacia(hoja) {
  for (let numeroFila = 1; numeroFila <= hoja.rowCount; numeroFila++) {
    if (valoresFila(hoja.getRow(numeroFila)).some(Boolean)) return false;
  }

  return true;
}

function leerHoja(hoja) {
  const limite = Math.min(hoja.rowCount, MAX_FILAS_BUSQUEDA);

  let empleado = null;
  let filaEncabezados = null;
  let encabezados = null;

  for (let numeroFila = 1; numeroFila <= limite; numeroFila++) {
    const fila = hoja.getRow(numeroFila);

    if (!empleado) {
      const resultado = leerDatosEmpleado(textoCelda(fila, 1));

      if (resultado) {
        if (resultado.faltantes.length > 0) {
          throw new ErrorNegocio(
            `Hoja "${hoja.name}": faltan datos del empleado en la fila ${numeroFila}: ${resultado.faltantes.join(', ')}`,
            400,
            'DATOS_EMPLEADO_FALTANTES'
          );
        }

        empleado = resultado.datos;
      }

      continue;
    }

    const valores = valoresFila(fila);

    if (validarColumnas(valores).length === 0) {
      filaEncabezados = numeroFila;
      encabezados = valores;
      break;
    }
  }

  if (!empleado) {
    throw new ErrorNegocio(
      `Hoja "${hoja.name}": no se encontró la fila con los datos del empleado ("Id del Empleado: ..."). El archivo debe ser el reporte de marcaciones de Z-BioTime con una hoja por empleado`,
      400,
      'FORMATO_INVALIDO'
    );
  }

  if (!filaEncabezados) {
    throw new ErrorNegocio(
      `Hoja "${hoja.name}": no se encontraron los encabezados ${COLUMNAS_MARCACION.join(', ')}`,
      400,
      'COLUMNAS_FALTANTES'
    );
  }

  const filas = [];

  for (let numeroFila = filaEncabezados + 1; numeroFila <= hoja.rowCount; numeroFila++) {
    const fila = hoja.getRow(numeroFila);
    const registro = { ...empleado };
    let tieneDatos = false;

    encabezados.forEach((encabezado, indice) => {
      if (!encabezado) return;

      const valor = fila.getCell(indice + 1).value;
      registro[nombreCanonico(encabezado)] = valor;

      if (valor !== null && valor !== undefined && valor !== '') {
        tieneDatos = true;
      }
    });

    if (tieneDatos) {
      filas.push({ hoja: hoja.name, numeroFila, datos: registro });
    }
  }

  return filas;
}

async function leerExcel(rutaArchivo) {
  const libro = new ExcelJS.Workbook();

  try {
    await libro.xlsx.readFile(rutaArchivo);
  } catch {
    throw new ErrorNegocio(
      'El archivo no es un Excel válido',
      400,
      'ARCHIVO_INVALIDO'
    );
  }

  const hojas = libro.worksheets.filter((hoja) => !hojaVacia(hoja));

  if (hojas.length === 0) {
    throw new ErrorNegocio(
      'El archivo no contiene hojas con datos',
      400,
      'ARCHIVO_VACIO'
    );
  }

  const filas = hojas.flatMap(leerHoja);

  if (filas.length === 0) {
    throw new ErrorNegocio(
      'El archivo no contiene registros de marcaciones',
      400,
      'ARCHIVO_VACIO'
    );
  }

  return {
    totalHojas: hojas.length,
    totalFilas: filas.length,
    filas,
  };
}

module.exports = leerExcel;
