const express = require('express');

const { listar } = require('../controllers/vacacionesController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const router = express.Router();

router.get('/', requiereSesion, requierePermiso('ver_consolidado'), listar);

module.exports = router;