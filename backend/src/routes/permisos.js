const express = require('express');

const { importarPermisos } = require('../controllers/permisosController');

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

module.exports = router;