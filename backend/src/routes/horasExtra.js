const express = require('express');

const { importarHorasExtra } = require('../controllers/horasExtraController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const validarArchivo = require('../middleware/validarArchivo');

const router = express.Router();

router.post(
  '/importar',
  requiereSesion,
  requierePermiso('importar'),
  validarArchivo,
  importarHorasExtra
);

module.exports = router;