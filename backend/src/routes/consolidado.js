const express = require('express');

const { ver, exportar } = require('../controllers/consolidadoController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const router = express.Router();

router.get('/', requiereSesion, requierePermiso('ver_consolidado'), ver);
router.get('/excel', requiereSesion, requierePermiso('ver_consolidado'), exportar);

module.exports = router;
