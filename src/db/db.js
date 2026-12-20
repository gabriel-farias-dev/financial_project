const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.SQLCONNECT,
});
module.exports = pool;
