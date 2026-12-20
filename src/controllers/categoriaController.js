const db = require("../db/db");

const getCategorias = async (req, res) => {
  try {
    const { rows } = await db.query("SELECT * FROM PROD.DIM_CATEGORIA");
    res.json(rows);
  } catch (err) {
    console.log("deu errado");
    res.status(500).json({ erro: "Falha ao trazer os dados de categoria" });
  }
};

module.exports = { getCategorias };
