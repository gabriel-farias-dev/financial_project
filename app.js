require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const porta = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

const dataRoutes = require("./src/routes/routes");
app.use("/api/v1/data", dataRoutes);

app.listen(porta, () => {
  console.log(`Trabalhando na porta ${porta} ... `);
});
