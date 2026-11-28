import apps from "./app.js";
import express from 'express'

const app = express()

app.use(express.json())

const PORT = process.env.PORT || 8981;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});