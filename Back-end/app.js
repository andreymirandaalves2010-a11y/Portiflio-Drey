
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import router from "./rotas/router.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Processamento de formulários e JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Arquivos CSS, imagens e JavaScript do Front-end
app.use(express.static(path.join(__dirname, "../Front-end")));

// Página inicial
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../index.html"));
});

// Rotas
app.use("/", router);

export default app;
