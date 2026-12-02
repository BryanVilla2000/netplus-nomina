exports.up = async (knex) => {
  await knex.schema.createTable('horas_extra', (table) => {
    table.increments('id').primary();
    table
      .integer('empleado_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('empleados')
      .onUpdate('CASCADE')
      .onDelete('RESTRICT');
    table
      .integer('importacion_id')
      .unsigned()
      .references('id')
      .inTable('importaciones')
      .onUpdate('CASCADE')
      .onDelete('SET NULL');
    table.string('tipo', 60).notNullable();
    table.dateTime('inicio').notNullable();
    table.dateTime('fin').notNullable();
    table.integer('minutos').notNullable();
    table.text('razon');
    table.string('estado', 20).notNullable();
    table.text('comentarios');
    table.dateTime('solicitada_en');
    table.timestamp('creado_en', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(['empleado_id', 'inicio']);
    table.index(['estado']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('horas_extra');
};