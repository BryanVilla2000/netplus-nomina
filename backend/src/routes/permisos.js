const express = require('express');

const { importarPermisos, listar } = require('../controllers/permisosController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const validarArchivo = require('../middleware/validarArchivo');

const router = express.Router();

router.post(
  '/importar',
  requiereSesion,
  requierePermiso('importar'),
  validarArchivo,
  importarPermisos
);

router.get('/', requiereSesion, requierePermiso('ver_panel'), listar);

module.exports = router;