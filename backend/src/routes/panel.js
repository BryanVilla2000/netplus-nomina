const express = require('express');

const { ver } = require('../controllers/panelController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const router = express.Router();

router.get('/', requiereSesion, requierePermiso('ver_panel'), ver);

module.exports = router;