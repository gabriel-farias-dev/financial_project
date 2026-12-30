const db = require("../db/db");

const getMeses = async (req, res) => {
  id_search = req.usuario;

  const db_result = await db.query("select * from prod.ft_orcamento");

  return res.status(200).json(db_result.rows);
};

module.exports = { getMeses };
