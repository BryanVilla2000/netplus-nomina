const express = require('express');

const { importarHorarios, verSemana } = require('../controllers/horariosController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const validarArchivo = require('../middleware/validarArchivo');

const router = express.Router();

router.post(
  '/importar',
  requiereSesion,
  requierePermiso('importar'),
  validarArchivo,
  importarHorarios
);

router.get('/', requiereSesion, requierePermiso('ver_panel'), verSemana);

module.exports = router;
