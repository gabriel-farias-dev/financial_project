const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;

const autenticar = (req, res, next) => {
  const auth_header = req.headers["authorization"];

  const token = auth_header && auth_header.split(" ")[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, usuario) => {
    if (err) {
      return res.sendStatus(403);
    }

    req.usuario = usuario.id;

    next();
  });
};

module.exports = autenticar;
