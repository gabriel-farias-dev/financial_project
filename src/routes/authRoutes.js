const express = require("express");
const router = express.Router();
const {
  cadastroUsuario,
  logarUsuario,
} = require("../controllers/usuarioController");

router.post("/signup", cadastroUsuario);
router.post("/signin", logarUsuario);

module.exports = router;
