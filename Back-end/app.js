
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import router from "./rotas/router.js";
import { montarPagina } from "./pagina.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Processamento de formulários e JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cache: o CDN da Vercel guarda as respostas (s-maxage) e limpa a cada novo deploy.
// Arquivos pedidos com ?v=<hash> (a página inicial sempre pede assim) nunca mudam
// naquele endereço: o navegador guarda por 1 ano. Sem ?v=, imagens 7 dias e CSS/JS 10 minutos.
const CACHE_CDN = "s-maxage=31536000, stale-while-revalidate=86400";
const CACHE_FIXO = "public, max-age=31536000, immutable";
const CACHE_IMAGEM = `public, max-age=604800, ${CACHE_CDN}`;
const CACHE_CODIGO = `public, max-age=600, ${CACHE_CDN}`;
const CACHE_PAGINA = `public, max-age=0, must-revalidate, ${CACHE_CDN}`;

// A página inicial é montada uma vez por instância (CSS embutido e endereços versionados)
const PAGINA = montarPagina();

// Arquivos CSS, imagens e JavaScript do Front-end
app.use(express.static(path.join(__dirname, "../Front-end"), {
    setHeaders(res, filePath) {
        if (res.req.query.v) {
            res.setHeader("Cache-Control", CACHE_FIXO);
        } else if (/\.(webp|avif|png|jpe?g|svg|ico|woff2?)$/i.test(filePath)) {
            res.setHeader("Cache-Control", CACHE_IMAGEM);
        } else if (/\.(css|js)$/i.test(filePath)) {
            res.setHeader("Cache-Control", CACHE_CODIGO);
        }
    }
}));

// Página inicial
app.get("/", (req, res) => {
    res.setHeader("Cache-Control", CACHE_PAGINA);
    res.type("html").send(PAGINA);
});

// Rotas
app.use("/", router);

export default app;
