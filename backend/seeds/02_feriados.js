const FERIADOS = [
  { nombre: 'Año Nuevo', original: '2026-01-01' },
  { nombre: 'Puente de Año Nuevo', original: '2026-01-02' },
  { nombre: 'Carnaval', original: '2026-02-16' },
  { nombre: 'Carnaval', original: '2026-02-17' },
  { nombre: 'Viernes Santo', original: '2026-04-03' },
  { nombre: 'Día del Trabajo', original: '2026-05-01' },
  { nombre: 'Batalla de Pichincha', original: '2026-05-24', trasladada: '2026-05-25' },
  { nombre: 'Primer Grito de Independencia', original: '2026-08-10' },
  { nombre: 'Independencia de Guayaquil', original: '2026-10-09' },
  { nombre: 'Día de los Difuntos', original: '2026-11-02' },
  { nombre: 'Independencia de Cuenca', original: '2026-11-03' },
  { nombre: 'Navidad', original: '2026-12-25' },

  { nombre: 'Año Nuevo', original: '2027-01-01' },
  { nombre: 'Carnaval', original: '2027-02-08' },
  { nombre: 'Carnaval', original: '2027-02-09' },
  { nombre: 'Viernes Santo', original: '2027-03-26' },
  { nombre: 'Día del Trabajo', original: '2027-05-01', trasladada: '2027-04-30' },
  { nombre: 'Batalla de Pichincha', original: '2027-05-24' },
  { nombre: 'Primer Grito de Independencia', original: '2027-08-10', trasladada: '2027-08-09' },
  { nombre: 'Independencia de Guayaquil', original: '2027-10-09', trasladada: '2027-10-08' },
  { nombre: 'Día de los Difuntos', original: '2027-11-02', trasladada: '2027-11-01' },
  { nombre: 'Independencia de Cuenca', original: '2027-11-03', trasladada: '2027-11-02' },
  { nombre: 'Navidad', original: '2027-12-25' },
];

exports.seed = async (knex) => {
  let nuevos = 0;

  for (const f of FERIADOS) {
    const existente = await knex('feriados')
      .whereRaw('lower(nombre) = lower(?)', [f.nombre])
      .where({ fecha_original: f.original })
      .first();

    if (existente) continue;

    await knex('feriados').insert({
      nombre: f.nombre,
      fecha_original: f.original,
      fecha_trasladada: f.trasladada ?? null,
    });

    nuevos++;
  }

  console.log(`Feriados de Ecuador listos (${nuevos} nuevos, ${FERIADOS.length} en total)`);
};