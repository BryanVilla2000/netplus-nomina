const express = require('express');

const { importarHorasExtra, listar } = require('../controllers/horasExtraController');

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

router.get('/', requiereSesion, requierePermiso('ver_panel'), listar);

module.exports = router;