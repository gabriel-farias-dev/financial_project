const db = require("../db/db");

const getItens = async (req, res) => {
  const id_search = req.usuario;
  const params = req.query;

  const filtros = { ativo: "ativo", categoria_id: "categoria_id" };
  const condicoes = ["usuario_id = $1"];
  const db_params = [id_search];

  for (let param in filtros) {
    db_params.push(params[param]);
    condicoes.push(`${filtros[param]} = $${db_params.length}`);
  }
  const sql_final = "where " + condicoes.join(" and ");

  try {
    const { rows } = await db.query(
      "select * from prod.dim_itens " + sql_final,
      db_params,
    );

    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json("Não foi possivel conectar ao banco");
  }
};

const createItens = async (req, res) => {
  const id_search = req.usuario;
  const { categoria_id, pessoa, nome_item, valor_padrao, ativo } = req.body;

  //olhando pra entender se a pessoa existe e é do usuario
  try {
    const db_res = await db.query(
      "select * from prod.dim_pessoas where usuario_id = $1 and id=$2 and ativo=true ",
      [id_search, pessoa],
    );
    if (db_res.rowCount === 0) {
      return res.status(422).json("Pessoa não existe");
    }
  } catch (err) {
    return res.status(500).json({ err: "Não foi consultar a pessoa" });
  }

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
  const id_itens = req.params.id;
  const { categoria_id, pessoa, nome_item, valor_padrao, ativo } = req.body;

  //verificando se a nova pessoa que esta vindo é do mesmo usuario
  try {
    const check_pessoa = await db.query(
      "select * from prod.dim_pessoas where usuario_id = $1 and id = $2",
      [id_search, pessoa],
    );

    if (check_pessoa.rowCount === 0) {
      return res.status(404).json({ error: "Pessoa nao achada" });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Erro na comunicacação com o banco" });
  }

  try {
    const db_result = await db.query(
      "update prod.dim_Itens set categoria_id = $1, pessoa = $2, nome_item=$3, valor_padrao=$4, ativo=$5 where usuario_id = $6 and id = $7 RETURNING *; ",
      [
        categoria_id,
        pessoa,
        nome_item,
        valor_padrao,
        ativo,
        id_search,
        id_itens,
      ],
    );

    if (db_result.rowCount === 0) {
      return res.status(404).json("Nenhuma linha modificada");
    }

    return res
      .status(200)
      .json({ sucess: "Modificacao feita com sucesso", dados: db_result.rows });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ err: "Não foi possivel modificar no banco" });
  }
};

const deleteItens = async (req, res) => {
  // pra deletar um item, precisa deletar o lancamento desse item
};

module.exports = { getItens, createItens, editItens, deleteItens };
