// horario planificado de cada colaborador por día: hasta dos tramos
// (mañana y tarde, con el almuerzo entre ellos) o el día libre
exports.up = async (knex) => {
  await knex.schema.createTable('horarios', (table) => {
    table.increments('id');
    table
      .integer('empleado_id')
      .notNullable()
      .references('id')
      .inTable('empleados')
      .onUpdate('CASCADE')
      .onDelete('RESTRICT');
    table.date('fecha').notNullable();
    table.string('agencia', 100);
    table.boolean('libre').notNullable().defaultTo(false);
    table.time('entrada_1');
    table.time('salida_1');
    table.time('entrada_2');
    table.time('salida_2');
    table.integer('minutos_planificados').notNullable().defaultTo(0);
    table
      .integer('importacion_id')
      .references('id')
      .inTable('importaciones')
      .onUpdate('CASCADE')
      .onDelete('SET NULL');
    table.timestamp('creado_en', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('actualizado_en', { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.unique(['empleado_id', 'fecha']);
    table.index(['fecha']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('horarios');
};
