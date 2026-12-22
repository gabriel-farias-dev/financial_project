const bcrypt = require("bcryptjs");
const db = require("../db/db");
const jwt = require("jsonwebtoken");

const salt = parseInt(process.env.SALT);

const logarUsuario = async (req, res) => {
  const { email, senha } = req.body;

  const db_res = await db.query(
    "select id as db_id, nome as db_nome, email as db_email, password from prod.dim_usuarios where email = $1",
    [email],
  );

  if (db_res.rowCount == 0) {
    console.log("Não achado o usuario");
    return res.status(401).json({ "Nao Autorizado": "Senha nao autorizada" });
  }

  result = await bcrypt.compare(senha, db_res.rows[0].password);

  if (!result) {
    return res.status(401).json({ "Nao Autorizado": "Senha nao autorizada" });
  }

  secret = process.env.JWT_SECRET;
  const payload = {
    id: db_res.rows[0].db_id,
  };

  const token = jwt.sign(payload, secret, { expiresIn: "7d" });

  return res.json({ token: token });
};

const cadastroUsuario = async (req, res) => {
  const { nome, email, senha } = req.body;

  // SABER SE O USUARIO JA ESTA CADASTRADO
  try {
    const db_res = await db.query(
      "select email from prod.dim_usuarios where email = $1",
      [email],
    );

    if (db_res.rowCount !== 0) {
      return res.status(409).json({ erro: "usuario ja cadastrado" });
    }
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ erro: "Nao foi possivel pesquisar o usuario" });
  }

  //   Cadastrar o usuario
  const hasPass = await bcrypt.hash(senha, salt);
  try {
    db.query(
      "insert into prod.dim_usuarios (nome, email, password) values ($1, $2, $3)",
      [nome, email, hasPass],
    );
    return res.status(200).json({ sucess: "cadastrado com sucesso" });
  } catch (err) {
    return res
      .status(500)
      .json({ erro: "Erro na hora de cadastrar o usuario" });
  }
};

module.exports = { cadastroUsuario, logarUsuario };
