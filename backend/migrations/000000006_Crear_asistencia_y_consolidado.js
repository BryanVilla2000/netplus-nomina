exports.up = async (knex) => {
  await knex.schema.createTable('asistencias_diarias', (table) => {
    table.increments('id');
    table
      .integer('empleado_id')
      .notNullable()
      .references('id')
      .inTable('empleados')
      .onUpdate('CASCADE')
      .onDelete('RESTRICT');
    table.date('fecha').notNullable();
    table
      .integer('turno_id')
      .references('id')
      .inTable('turnos')
      .onUpdate('CASCADE')
      .onDelete('SET NULL');
    table
      .integer('feriado_id')
      .references('id')
      .inTable('feriados')
      .onUpdate('CASCADE')
      .onDelete('SET NULL');
    table.time('primera_entrada');
    table.time('ultima_salida');
    table.integer('minutos_trabajados').notNullable().defaultTo(0);
    table.integer('minutos_atraso').notNullable().defaultTo(0);
    table.integer('minutos_falta').notNullable().defaultTo(0);
    table.integer('minutos_extra').notNullable().defaultTo(0);
    table.string('estado', 30).notNullable().defaultTo('pendiente');
    table.timestamp('creado_en', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.unique(['empleado_id', 'fecha']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('asistencias_diarias');
};