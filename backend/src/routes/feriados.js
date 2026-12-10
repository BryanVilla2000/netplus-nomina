const express = require('express');

const {
  listar,
  crear,
  actualizar,
  eliminar,
} = require('../controllers/feriadosController');

const { requiereSesion, requierePermiso } = require('../middleware/auth');

const router = express.Router();

router.use(requiereSesion, requierePermiso('configurar'));

router.get('/', listar);
router.post('/', crear);
router.put('/:id', actualizar);
router.delete('/:id', eliminar);

module.exports = router;