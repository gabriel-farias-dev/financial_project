const express = require("express");
const router = express.Router();
const { getCategorias } = require("../controllers/categoriaController");
const {
  getPessoas,
  createPessoas,
  editPessoas,
  deletePessoas,
} = require("../controllers/pessoasController");
const {
  getItens,
  createItens,
  editItens,
} = require("../controllers/itensController");
const autenticar = require("../midllewares/auth");

router.get("/categorias", autenticar, getCategorias);

//pessoas
router.get("/pessoas", autenticar, getPessoas);
router.post("/pessoas", autenticar, createPessoas);
router.patch("/pessoas/:id", autenticar, editPessoas);
router.delete("/pessoas/:id", autenticar, deletePessoas);

//itens
router.get("/itens", autenticar, getItens);
router.post("/itens", autenticar, createItens);
router.patch("/itens/:id", autenticar, editItens);

module.exports = router;
