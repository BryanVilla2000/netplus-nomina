
const express = require('express');

const {
  importarMarcaciones,
} = require('../controllers/marcacionesController');

const {
  requiereSesion,
  requierePermiso,
} = require('../middleware/auth');

const validarArchivo = require('../middleware/validarArchivo');

const router = express.Router();

const { listarImportaciones } = require('../controllers/importacionesController');
router.post(
  '/importar',
  requiereSesion,
  requierePermiso('importar'),
  validarArchivo,
  importarMarcaciones
);

router.get(
  '/importaciones',
  requiereSesion,
  requierePermiso('importar'),
  listarImportaciones
);
module.exports = router;
