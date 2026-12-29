const db = require("../db/db");

const getPessoas = async (req, res) => {
  const id_search = req.usuario;
  const ativo = req.query.ativo;

  if (ativo === "todas") {
    const { rows } = await db.query(
      "select * from prod.dim_pessoas where usuario_id = $1",
      [id_search],
    );
    return res.status(200).json(rows);
  }

  const { rows } = await db.query(
    "select * from prod.dim_pessoas where usuario_id = $1 and ativo = 'True'",
    [id_search],
  );
  return res.status(200).json(rows);
};

const createPessoas = async (req, res) => {
  const id_search = req.usuario;
  const { nome } = req.body;
  try {
    const db_res = await db.query(
      "insert into prod.dim_pessoas (usuario_id, nome) values ($1, $2)",
      [id_search, nome, ativo],
    );
    return res
      .status(201)
      .json({ sucess: "Inserido uma nova pessoa", linha: db_res.rows });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel subir no banco" });
  }
};

const editPessoas = async (req, res) => {
  const id_search = req.usuario;
  const id_pessoa = req.params.id;
  const { nome, ativo } = req.body;
  try {
    const db_resut = await db.query(
      "update prod.dim_pessoas set nome = coaslece($1,nome), ativo = coaslece($1,ativo) where usuario_id = $3 and id = $4 RETURNING *; ",
      [nome, ativo, id_search, id_pessoa],
    );

    if (db_resut.rowCount === 0) {
      return res.status(404).json("Nenhuma linha modificada");
    }

    return res.status(200).json({ sucess: "Modificacao feita com sucesso" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel modificar no banco" });
  }
};

const deletePessoas = async (req, res) => {
  const id_search = req.usuario;
  const id_pessoa = req.params.id;
  try {
    const db_resut = await db.query(
      "update prod.dim_pessoas set ativo = $1 where usuario_id = $2 and id = $3 RETURNING *; ",
      ["false", id_search, id_pessoa],
    );

    if (db_resut.rowCount === 0) {
      return res
        .status(201)
        .json({ SucessWithWarning: "Nenhuma linha modificada" });
    }

    return res.status(200).json({ sucess: "Desativacao feita com sucesso" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel desativar no banco" });
  }
};

module.exports = { getPessoas, createPessoas, editPessoas, deletePessoas };
