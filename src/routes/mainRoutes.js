const express = require("express");
const router = express.Router();
const { getCategorias } = require("../controllers/categoriaController");
const autenticar = require("../midllewares/auth");

router.get("/categorias", autenticar, getCategorias);

module.exports = router;
