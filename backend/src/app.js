const express = require('express');
const cors = require('cors');
const config = require('./config/config');
const { noEncontrado, manejadorErrores } = require('./middleware/errores');
const authRutas = require('./routes/auth');
const marcacionesRutas = require('./routes/marcaciones');
const feriadosRutas = require('./routes/feriados');
const permisosRutas = require('./routes/permisos');
const reportesRutas = require('./routes/reportes');
const horasExtraRutas = require('./routes/horasExtra');
const vacacionesRutas = require('./routes/vacaciones');
const panelRutas = require('./routes/panel');
const horariosRutas = require('./routes/horarios');
const consolidadoRutas = require('./routes/consolidado');

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: config.FRONTEND_URL }));
app.use(express.json({ limit: '10kb' }));

// rutas
app.use('/api/auth', authRutas);
app.use('/api/marcaciones', marcacionesRutas);
app.use('/api/feriados', feriadosRutas);
app.use('/api/permisos', permisosRutas);
app.use('/api/reportes', reportesRutas);
app.use('/api/horas-extra', horasExtraRutas);
app.use('/api/vacaciones', vacacionesRutas);
app.use('/api/panel', panelRutas);
app.use('/api/horarios', horariosRutas);
app.use('/api/consolidado', consolidadoRutas);

app.use(noEncontrado);
app.use(manejadorErrores);

module.exports = app;
