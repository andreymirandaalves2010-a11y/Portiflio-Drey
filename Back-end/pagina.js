import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

/*
  Monta a página inicial uma vez, quando o servidor sobe:
  - o main.css vai minificado direto no HTML (sem requisição que bloqueia a primeira pintura);
  - cada /img/..., /js/... e /fonts/... ganha ?v=<hash do arquivo>, então pode ficar
    em cache por 1 ano: quando o arquivo muda, o endereço muda junto.
  Os arquivos de origem continuam do mesmo jeito; nada precisa ser gerado à mão.
*/

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(__dirname, "..");
const FRONT = path.join(RAIZ, "Front-end");

function hashDoArquivo(arquivo) {
    return createHash("sha1").update(readFileSync(arquivo)).digest("hex").slice(0, 10);
}

// Minificação simples e segura: tira comentários e espaços que não mudam nada
function minificarCSS(css) {
    return css
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .replace(/\s*([{};,>])\s*/g, "$1")
        .replace(/;}/g, "}")
        .trim();
}

function versionarEnderecos(html) {
    return html.replace(/(["\s,(])(\/(?:img|js|fonts)\/[\w.-]+\.(?:webp|avif|png|jpe?g|svg|js|woff2))(?:\?v=[\w-]+)?/g, (tudo, antes, endereco) => {
        const arquivo = path.join(FRONT, endereco);
        if (!existsSync(arquivo)) return tudo;
        return `${antes}${endereco}?v=${hashDoArquivo(arquivo)}`;
    });
}

export function montarPagina() {
    let html = readFileSync(path.join(RAIZ, "index.html"), "utf8");
    const css = minificarCSS(readFileSync(path.join(FRONT, "main.css"), "utf8"));

    html = html.replace(/<link rel="stylesheet" href="\/main\.css(?:\?v=[\w-]+)?">/, () => `<style>${css}</style>`);
    if (!html.includes("<style>")) throw new Error("index.html: o <link> do main.css não foi encontrado");
    return versionarEnderecos(html);
}
