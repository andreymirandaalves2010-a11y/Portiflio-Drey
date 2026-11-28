import app from "./app.js";

const PORT = process.env.PORT || 8981;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});