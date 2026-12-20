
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

// Cache: o CDN da Vercel guarda as respostas (s-maxage) e limpa a cada novo deploy.
// O navegador guarda imagens por 7 dias e CSS/JS por 10 minutos.
const CACHE_CDN = "s-maxage=31536000, stale-while-revalidate=86400";
const CACHE_IMAGEM = `public, max-age=604800, ${CACHE_CDN}`;
const CACHE_CODIGO = `public, max-age=600, ${CACHE_CDN}`;
const CACHE_PAGINA = `public, max-age=0, must-revalidate, ${CACHE_CDN}`;

// Arquivos CSS, imagens e JavaScript do Front-end
app.use(express.static(path.join(__dirname, "../Front-end"), {
    setHeaders(res, filePath) {
        if (/\.(webp|avif|png|jpe?g|svg|ico|woff2?)$/i.test(filePath)) {
            res.setHeader("Cache-Control", CACHE_IMAGEM);
        } else if (/\.(css|js)$/i.test(filePath)) {
            res.setHeader("Cache-Control", CACHE_CODIGO);
        }
    }
}));

// Página inicial
app.get("/", (req, res) => {
    res.setHeader("Cache-Control", CACHE_PAGINA);
    res.sendFile(path.join(__dirname, "../index.html"));
});

// Rotas
app.use("/", router);

export default app;
