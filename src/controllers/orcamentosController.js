const db = require("../db/db");

const getOrcamentos = async (req, res) => {
  const id_search = req.usuario;
  const mes = req.params.mes;

  try {
    const db_result = await db.query(
      "select b.* from prod.dim_orcamentos b inner join prod.dim_itens a on a.id = b.item_id and a.usuario_id = $1 where competencia = $2",
      [id_search, mes],
    );

    return res.status(200).json(db_result.rows);
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ err: "Erro na comunicacao com o Banco de dados" });
  }
};

const createOrcamentos = async (req, res) => {
  return;
};

const editOrcamentos = async (req, res) => {
  return;
};

const deleteOrcamentos = async (req, res) => {
  return;
};

module.exports = {
  getOrcamentos,
  createOrcamentos,
  editOrcamentos,
  deleteOrcamentos,
};
