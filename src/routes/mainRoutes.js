const express = require("express");
const router = express.Router();
const { getCategorias } = require("../controllers/categoriaController");
const {
  getPessoas,
  createPessoas,
  editPessoas,
  deletePessoas,
} = require("../controllers/pessoasController");
const { getMeses } = require("../controllers/mesesController");
const {
  getItens,
  createItens,
  editItens,
} = require("../controllers/itensController");
const autenticar = require("../midllewares/auth");
const { getOrcamentos } = require("../controllers/orcamentosController");
const { getMe, editMe } = require("../controllers/meController");

//me
router.get("/me", autenticar, getMe);
router.patch("/me", autenticar, editMe);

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

//orcamento
router.get("/meses/:mes/orcamentos", autenticar, getOrcamentos);

module.exports = router;
