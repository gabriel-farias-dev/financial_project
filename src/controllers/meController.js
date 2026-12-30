const db = require("../db/db");

const getMe = async (req, res) => {
  const id_search = req.usuario;

  try {
    const result_db = await db.query(
      "select nome,email,criado_em from prod.dim_usuarios where id = $1",
      [id_search],
    );
    return res.status(200).json(result_db.rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ err: "Nao foi possivel trazer os dados do banco" });
  }
};

const editMe = async (req, res) => {
  const id_search = req.usuario;
  const { nome, email } = req.body;

  try {
    const result_db = await db.query(
      "update prod.dim_usuarios set nome = coalesce($1,nome), email = coalesce($2,email) where id = $3 RETURNING NOME,EMAIL ",
      [nome, email, id_search],
    );
    return res.status(200).json(result_db.rows);
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json({ err: "Nao foi possivel modificar os dados do banco" });
  }
};

module.exports = { getMe, editMe };
