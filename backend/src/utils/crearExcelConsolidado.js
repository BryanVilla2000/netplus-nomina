// arma el Excel del consolidado con el mismo formato que usa Contabilidad
const ExcelJS = require('exceljs');

const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO',
  'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

// Excel guarda una duración como fracción de día: 90 min = 90 / 1440
const COLUMNAS = [
  { titulo: 'ID', campo: 'codigo', ancho: 8 },
  { titulo: 'Nombres', campo: 'nombres', ancho: 24 },
  { titulo: 'Apellidos', campo: 'apellidos', ancho: 24 },
  { titulo: 'Empresa', campo: 'empresa', ancho: 14 },
  { titulo: 'Departamento', campo: 'departamento', ancho: 30 },
  { titulo: 'Cargo', campo: 'cargo', ancho: 30 },
  { titulo: 'Horas Suplementarias', campo: 'suplementariasMinutos', ancho: 14, horas: true },
  { titulo: 'Horas Extras', campo: 'extraordinariasMinutos', ancho: 12, horas: true },
  { titulo: 'Horas Nocturnas', campo: 'nocturnasMinutos', ancho: 12, horas: true },
  { titulo: 'H. Ausentismo', campo: 'ausentismoMinutos', ancho: 12, horas: true },
  { titulo: 'Días de vacaciones', campo: 'diasVacaciones', ancho: 12 },
  { titulo: 'Observaciones', campo: 'observaciones', ancho: 50 },
];

const BORDE = { style: 'thin', color: { argb: 'FFBFBFBF' } };

async function crearExcelConsolidado({ periodo, filas }) {
  const libro = new ExcelJS.Workbook();
  const [anio, mes] = periodo.mes.split('-');
  const nombreMes = MESES[Number(mes) - 1];
  const hoja = libro.addWorksheet(`${nombreMes} ${anio}`);

  hoja.columns = COLUMNAS.map((c) => ({ width: c.ancho }));

  hoja.mergeCells(1, 1, 1, COLUMNAS.length);
  const titulo = hoja.getCell(1, 1);
  titulo.value = `CONSOLIDADO MENSUAL - ${nombreMes} ${anio} (${periodo.desde} al ${periodo.hasta})`;
  titulo.font = { bold: true, size: 14 };
  titulo.alignment = { horizontal: 'center' };

  const encabezado = hoja.getRow(2);
  encabezado.values = COLUMNAS.map((c) => c.titulo);
  encabezado.height = 32;
  encabezado.eachCell((celda) => {
    celda.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF233A84' } };
    celda.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    celda.border = { top: BORDE, left: BORDE, bottom: BORDE, right: BORDE };
  });

  for (const fila of filas) {
    const nueva = hoja.addRow(
      COLUMNAS.map((c) => (c.horas ? (fila[c.campo] ?? 0) / 1440 : (fila[c.campo] ?? '')))
    );
    COLUMNAS.forEach((c, i) => {
      const celda = nueva.getCell(i + 1);
      if (c.horas) celda.numFmt = '[h]:mm';
      celda.border = { top: BORDE, left: BORDE, bottom: BORDE, right: BORDE };
    });
    const obs = nueva.getCell(COLUMNAS.length);
    obs.alignment = { wrapText: true, vertical: 'top' };
    if (fila.faltas?.length || fila.ausentismoNoAprobadoMinutos) obs.font = { color: { argb: 'FFC00000' } };
  }

  hoja.views = [{ state: 'frozen', ySplit: 2 }];
  hoja.autoFilter = { from: { row: 2, column: 1 }, to: { row: 2, column: COLUMNAS.length } };
  return libro;
}

module.exports = crearExcelConsolidado;
