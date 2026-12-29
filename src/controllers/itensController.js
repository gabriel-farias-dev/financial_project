const db = require("../db/db");

const getItens = async (req, res) => {
  const id_search = req.usuario;
  const ativo = req.query.ativo;
  const categoria_id = req.query.categoria_id;

  if (ativo && categoria_id) {
    const { rows } = await db.query(
      "select * from prod.dim_Itens where usuario_id = $1 and ativo = $2 and categoria_id = $3",
      [id_search, ativo, categoria_id],
    );
    return res.status(200).json(rows);
  }
  if (ativo) {
    const { rows } = await db.query(
      "select * from prod.dim_Itens where usuario_id = $1 and ativo = $2",
      [id_search, ativo],
    );
    return res.status(200).json(rows);
  }

  if (categoria_id) {
    const { rows } = await db.query(
      "select * from prod.dim_Itens where usuario_id = $1 and categoria_id = $2",
      [id_search, categoria_id],
    );
    return res.status(200).json(rows);
  }

  const { rows } = await db.query(
    "select * from prod.dim_Itens where usuario_id = $1",
    [id_search],
  );
  return res.status(200).json(rows);
};

const createItens = async (req, res) => {
  const id_search = req.usuario;
  const { categoria_id, pessoa, nome_item, valor_padrao, ativo } = req.body;
  try {
    await db.query(
      "insert into prod.dim_Itens (usuario_id, categoria_id, pessoa, nome_item, valor_padrao, ativo) values ($1, $2, $3, $4, $5, $6)",
      [id_search, categoria_id, pessoa, nome_item, valor_padrao, ativo],
    );
    return res.status(200).json({ sucess: "Inserido um novo item" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel subir no banco" });
  }
};

const editItens = async (req, res) => {
  const id_search = req.usuario;
  const id_pessoa = req.params.id;
  const { nome, ativo } = req.body;
  try {
    const db_resut = await db.query(
      "update prod.dim_Itens set nome = $1, ativo = $2 where usuario_id = $3 and id = $4 RETURNING *; ",
      [nome, ativo, id_search, id_pessoa],
    );

    if (db_resut.rowCount === 0) {
      return res.status(201).json("Nenhuma linha modificada");
    }

    return res.status(200).json({ sucess: "Modificacao feita com sucesso" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel modificar no banco" });
  }
};

const deleteItens = async (req, res) => {
  const id_search = req.usuario;
  const id_pessoa = req.params.id;
  try {
    const db_resut = await db.query(
      "update prod.dim_Itens set ativo = $1 where usuario_id = $2 and id = $3 RETURNING *; ",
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

module.exports = { getItens, createItens, editItens, deleteItens };
