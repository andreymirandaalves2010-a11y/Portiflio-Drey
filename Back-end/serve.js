import apps from "./app";

const app = express()

app.use(express.json())

const PORT = process.env.PORT || 8081;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});