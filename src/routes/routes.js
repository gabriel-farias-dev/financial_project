const express = require("express");
const router = express.Router();
const { getCategorias } = require("../controllers/categoriaController");
const {
  cadastroUsuario,
  logarUsuario,
} = require("../controllers/usuarioController");

router.get("/categorias", getCategorias);
router.post("/signup", cadastroUsuario);
router.post("/signin", logarUsuario);

module.exports = router;
