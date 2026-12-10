const express = require('express');
const cors = require('cors');
const config = require('./config/config');
const db = require('./config/db');
const authRutas = require('./routes/auth'); // NUEVO
const marcacionesRutas = require('./routes/marcaciones');
const reportesRutas = require('./routes/reportes');
const permisosRutas = require('./routes/permisos');
const { noEncontrado, manejadorErrores } = require('./middleware/errores');
const feriadosRutas = require('./routes/feriados');
const horasExtraRutas = require('./routes/horasExtra');
const vacacionesRutas = require('./routes/vacaciones');
const panelRutas = require('./routes/panel');



const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: config.FRONTEND_URL }));
app.use(express.json({ limit: '10kb' }));



app.use('/api/auth', authRutas); // 
app.use('/api/marcaciones', marcacionesRutas);
app.use('/api/reportes', reportesRutas);
app.use('/api/permisos', permisosRutas);
app.use('/api/feriados', feriadosRutas);
app.use('/api/horas-extra', horasExtraRutas);
app.use('/api/vacaciones', vacacionesRutas);
app.use('/api/panel', panelRutas);



app.use(noEncontrado);
app.use(manejadorErrores);

module.exports = app;