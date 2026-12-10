
const express = require('express');

const { reporteDiario } = require('../controllers/reportesController');
const { empleados, marcaciones } = require('../controllers/marcacionesEmpleadoController');
const { requiereSesion, requierePermiso } = require('../middleware/auth');

const router = express.Router();

router.get('/diario', requiereSesion, requierePermiso('ver_panel'), reporteDiario);
router.get('/empleados', requiereSesion, requierePermiso('ver_panel'), empleados);
router.get('/empleados/:id/marcaciones', requiereSesion, requierePermiso('ver_panel'), marcaciones);

module.exports = router;