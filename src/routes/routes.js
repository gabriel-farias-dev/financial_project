const express = require("express");
const router = express.Router();

router.get("/categorias", (req, res) => res.send("funcionando"));

module.exports = router;
