
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

function escapeHTML(valor) {
    const entidades = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(valor).replace(/[&<>"']/g, (caractere) => {
        return entidades[caractere];
    });
}

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.get("/testar", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../../Front-end/testar.html")
    )
})

router.get("/testar-agendamento", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../../Front-end/testar2.html")
    );
});

router.post("/cadastro", (req, res) => {
    const { nome, idade, email, senha } = req.body;

    if (!nome || !idade || !email || !senha) {
        return res.status(400).send(`
            <h2>Preencha todos os campos!</h2>
            <a href="/testar">Voltar</a>
        `);
    }
    
    console.log("Novo cadastro recebido!");

    res.send(`
    <!DOCTYPE html>
    <html lang="pt-br">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cadastro recebido | Andrey.dev</title>
        <link rel="stylesheet" href="/testar.css">
        <style>
            .result-card {
                text-align: center;
            }

            .status-icon {
                width: 76px;
                height: 76px;
                margin: 0 auto 1.5rem;
                display: grid;
                place-items: center;
                color: #00E5FF;
                font-size: 2.2rem;
                border: 1px solid rgba(0, 229, 255, .3);
                border-radius: 22px;
                background: rgba(0, 229, 255, .08);
                box-shadow: 0 0 25px rgba(0, 229, 255, .15);
            }

            .result-card h1 {
                font-size: clamp(1.5rem, 5vw, 2rem);
                margin-bottom: .5rem;
            }

            .result-card .description {
                color: #9299A5;
                margin-bottom: 2rem;
            }

            .user-data {
                padding: 1.3rem;
                margin: 1.5rem 0;
                text-align: left;
                background: rgba(0, 0, 0, .25);
                border: 1px solid rgba(0, 229, 255, .15);
                border-radius: 14px;
            }

            .user-data p {
                padding: .65rem 0;
                color: #9299A5;
                border-bottom: 1px solid rgba(255,255,255,.06);
                overflow-wrap: anywhere;
            }

            .user-data p:last-child {
                border-bottom: none;
            }

            .user-data strong {
                color: #00E5FF;
            }

            .result-note {
                color: #9299A5;
                font-size: .8rem;
                margin-top: 1.2rem;
            }

            .back-link {
                display: inline-flex;
                justify-content: center;
                align-items: center;
                width: 100%;
                min-height: 52px;
                margin-top: 1rem;
                color: #021014;
                background: linear-gradient(135deg, #00E5FF, #00B8D4);
                border-radius: 12px;
                font-weight: 800;
                text-decoration: none;
                transition: .3s ease;
            }

            .back-link:hover {
                transform: translateY(-3px);
                box-shadow: 0 0 30px rgba(0,229,255,.35);
            }
        </style>
    </head>

    <body>
        <header>
            <h1>ANDREY.DEV</h1>
            <h2>Resposta da API</h2>
        </header>

        <main class="result-card">
            <div class="status-icon">✓</div>

            <h1>Cadastro recebido!</h1>

            <p class="description">
                O Back-end recebeu os dados enviados pelo formulário.
            </p>

            <div class="user-data">
                <p><strong>Nome:</strong> ${escapeHTML(nome)}</p>
                <p><strong>Idade:</strong> ${escapeHTML(idade)}</p>
                <p><strong>Email:</strong> ${escapeHTML(email)}</p>
                <p><strong>Senha:</strong> Não exibida por segurança.</p>
            </div>

            <a href="/testar" class="back-link">
                ← Voltar ao formulário
            </a>

            <p class="result-note">
                TESTE DE API • NODE.JS • EXPRESS
            </p>
        </main>
    </body>
    </html>
    `);
});



router.post('/agendamento', (req, res)=>{
    const nome = req.body.nome
    const email = req.body.email
    const procedimento = req.body.procedimento
    const hora = req.body.hora

    if (!nome || !email || !procedimento || !hora) {
        return res.status(400).send(`
            <h2>Preencha todos os campos!</h2>
            <a href="/testar">Voltar</a>
        `);
    }
    console.log("Novo agendamento recebido!");

    res.send(`
    <!DOCTYPE html>
    <html lang="pt-br">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Agendamento recebido | Andrey.dev</title>
        <link rel="stylesheet" href="/testar.css">

        <style>
            .result-card {
                text-align: center;
            }

            .status-icon {
                width: 76px;
                height: 76px;
                margin: 0 auto 1.5rem;
                display: grid;
                place-items: center;
                color: #00E5FF;
                font-size: 2.2rem;
                border: 1px solid rgba(0, 229, 255, .3);
                border-radius: 22px;
                background: rgba(0, 229, 255, .08);
                box-shadow: 0 0 25px rgba(0, 229, 255, .15);
            }

            .result-card h1 {
                font-size: clamp(1.5rem, 5vw, 2rem);
                margin-bottom: .5rem;
            }

            .description {
                color: #9299A5;
                margin-bottom: 2rem;
            }

            .user-data {
                padding: 1.3rem;
                margin: 1.5rem 0;
                text-align: left;
                background: rgba(0, 0, 0, .25);
                border: 1px solid rgba(0, 229, 255, .15);
                border-radius: 14px;
            }

            .user-data p {
                padding: .65rem 0;
                color: #9299A5;
                border-bottom: 1px solid rgba(255,255,255,.06);
                overflow-wrap: anywhere;
            }

            .user-data p:last-child {
                border-bottom: none;
            }

            .user-data strong {
                color: #00E5FF;
            }

            .back-link {
                display: inline-flex;
                justify-content: center;
                align-items: center;
                width: 100%;
                min-height: 52px;
                margin-top: 1rem;
                color: #021014;
                background: linear-gradient(135deg, #00E5FF, #00B8D4);
                border-radius: 12px;
                font-weight: 800;
                text-decoration: none;
                transition: .3s ease;
            }

            .back-link:hover {
                transform: translateY(-3px);
                box-shadow: 0 0 30px rgba(0,229,255,.35);
            }

            .result-note {
                color: #9299A5;
                font-size: .8rem;
                margin-top: 1.2rem;
            }
        </style>
    </head>

    <body>
        <header>
            <h1>ANDREY.DEV</h1>
            <h2>Resposta da API</h2>
        </header>

        <main class="result-card">

            <div class="status-icon">✓</div>

            <h1>Agendamento recebido!</h1>

            <p class="description">
                Seus dados foram recebidos pelo Back-end.
            </p>

            <div class="user-data">
                <p><strong>Nome:</strong> ${escapeHTML(nome)}</p>
                <p><strong>Email:</strong> ${escapeHTML(email)}</p>
                <p><strong>Procedimento:</strong> ${escapeHTML(procedimento)}</p>
                <p><strong>Horário:</strong> ${escapeHTML(hora)}</p>
            </div>

            <a href="/testar" class="back-link">
                ← Voltar ao formulário
            </a>

            <p class="result-note">
                AGENDAMENTO • NODE.JS • EXPRESS
            </p>

        </main>
    </body>
    </html>
    `);
    console.log(`Novo horário agendado! em nome de ${nome}, ás ${hora} com o procedimento ${procedimento}!`);
})


export default router;
