const ANOS = [2026, 2027, 2028, 2029];

const tela = document.getElementById("tela");
const nav = document.getElementById("nav");
const voltar = document.getElementById("voltar");
const trilha = document.getElementById("trilha");
const btnNova = document.getElementById("btn-nova");

// Semestre da tela de matérias aberta agora (ex.: "2026.2"), ou null
let semestreAtual = null;

// Semestre contando desde o início do curso: 2026.1 = 1º
function numeroDoSemestre (ano, num) {
    return (Number(ano) - ANOS[0]) * 2 + Number(num);
}

// ---------- CARTÃO DA MATÉRIA ----------

// Avaliações da matéria + a P3, se tiver
function itensDe(materia) {
    const itens = expandir(materia);
    if (materia.temP3) itens.push({ id: "p3", nome: "P3 (substitutiva)" });
    return itens;
}

function criarCartao(materia) {
    const itens = itensDe(materia);
    const cartao = document.createElement("div");
    cartao.className = "cartao";
    cartao.dataset.materia = materia.id;

    const ehProva = (i) => ["p1", "p2", "p3"].includes(i.id);
    const campo = (i) => `
        <label>${i.nome}
            <input type="number" min="0" max="10" step="0.01" data-id="${i.id}">
        </label>`;

    const provas = itens.filter(ehProva).map(campo).join("");
    const outros = itens.filter((i) => !ehProva(i)).map(campo).join("");

    cartao.innerHTML = `
        <div class="topo">
            <span class="nome">${materia.nome}</span>
            <span class="media"></span>
            <span class="status"></span>
        </div>
        <div class="painel" hidden>
            <div class="provas">${provas}</div>
            <div class="campos">${outros}</div>
            <h3>Quanto falta</h3>
            <ul class="falta"></ul>
            <button type="button" class="btn-editar">Editar matéria</button>
            <button type="button" class="btn-excluir">Excluir matéria</button>
        </div>`;

    const painel = cartao.querySelector(".painel");
    cartao.querySelector(".topo").addEventListener("click", () => {
        painel.hidden = !painel.hidden;
    });

    cartao.querySelector(".btn-editar").addEventListener("click", () => {
        abrirFormulario(materia);
    });

    cartao.querySelector(".btn-excluir").addEventListener("click", () => {
        if (!confirm(`Excluir "${materia.nome}" e todas as notas dela?`)) return;
        removerMateria(materia.id);
        cartao.remove();
    });

    cartao.addEventListener("input", () => atualizar(cartao, materia, itens));

    const salvas = carregarNotas(materia.id);
    cartao.querySelectorAll("input").forEach((input) => {
        if (salvas[input.dataset.id] !== undefined) {
            input.value = salvas[input.dataset.id];
        }
    });

    atualizar(cartao, materia, itens);
    return cartao;
}

function atualizar(cartao, materia, itens) {
    // Lê os campos. Vazio = nota que ainda não saiu
    const notas = {};
    cartao.querySelectorAll("input").forEach((input) => {
        if (input.value !== "") notas[input.dataset.id] = Number(input.value);
    });

    salvarNotas(materia.id, notas);
    
    // Média e aviso no topo
    const m = media(materia, notas);
    cartao.querySelector(".media").textContent = formatarMedia(m);

    const status = cartao.querySelector(".status");
    if (atingiu(m)) {
        status.textContent = "Aprovado ✓ ";
        status.className = "status ok";
    } else {
        status.textContent = "Abaixo de 5";
        status.className = "status ruim";
    }

    // Quanto falta em cada avaliação que ainda não tem nota
    let html = "";
    for (const item of itens) {
        if (notas[item.id] !== undefined) continue;
        const n = notaNecessaria(materia, notas, item.id);
        let texto;
        if (n === null) texto = "impossível só com ela";
        else if (n === 0) texto = "já passou, qualquer nota serve";
        else texto = `precisa de ${n.toFixed(2)}`;
        html += `<li>${item.nome}: ${texto}</li>`;
    }
    cartao.querySelector(".falta").innerHTML =
    html || "<li>Todas as notas já foram lançadas.</li>";
}

// ---------- RESUMOS (APROVAÇÃO) ----------

// Notas que faltam valem 0, então média >= 5 já é aprovação garantida
function aprovada(materia) {
    return atingiu(media(materia, carregarNotas(materia.id)));
}

function materiasDo(semestre) {
    return carregarMaterias().filter((m) => m.semestre === semestre);
}

function textoResumo (materias) {
    if (materias.length === 0) return "Nenhuma matéria";
    const ok = materias.filter(aprovada).length;
    return `Aprovadas: ${ok} de ${materias.length}`;
}

// ---------- TELAS ----------

function renderAnos() {
    const todas = carregarMaterias();
    tela.innerHTML = ANOS.map((ano) => {
        const materias = todas.filter((m) =>
            (m.semestre ?? "").startsWith(`${ano}.`)
        );
        return `
            <a class="cartao cartao-link" href="#/${ano}">
                <div class="topo">
                    <span class="nome">${ano}</span>
                    <span class="resumo-txt">${textoResumo(materias)}</span>
                </div>
            </a>`;
    }).join("");
}

function renderSemestres(ano) {
    tela.innerHTML = [1, 2]
        .map((num) => {
            const materias = materiasDo(`${ano}.${num}`);
            const itens = materias
                .map(
                    (m) => `
                    <li>
                        <span class="nome-materia">${m.nome}</span>
                        ${aprovada(m) ? '<span class="check">✓</span>' : ""}
                    </li>`
                )
                .join("");
            return `
                <a class="cartao cartao-link" href="#/${ano}/${num}">
                    <div class="topo">
                        <span class="nome">${ano}.${num} · ${numeroDoSemestre(ano, num)}º semestre</span>
                        <span class="resumo-txt">${textoResumo(materias)}</span>
                    </div>
                    ${itens ? `<ul class="materias-resumo">${itens}</ul>` : ""}
                </a>`;
        })
        .join("");
}

function renderMaterias(semestre) {
    tela.innerHTML = "";
    const materias = materiasDo(semestre);
    if (materias.length === 0) {
        tela.innerHTML =
            `<p class="vazio">Nenhuma matéria neste semestre ainda. Clique em "+ Adicionar matéria".</p>`;
            return;
    }
    for (const materia of materias) tela.appendChild(criarCartao(materia));
}

// ---------- NAVEGAÇÃO ----------

function rotear() {
    const [ano, num] = location.hash.replace(/^#\/?/, "").split("/");
    const anoValido = ANOS.includes(Number(ano));
    const numValido = num === "1" || num === "2";

    semestreAtual = null;
    btnNova.hidden = true;

    if (!anoValido) {
        nav.hidden = true;
        renderAnos();
    } else if (!numValido) {
        nav.hidden = false;
        voltar.href = "#/";
        trilha.textContent = ano;
        renderSemestres(ano);
    } else {
        semestreAtual = `${ano}.${num}`;
        nav.hidden = false;
        voltar.href = `#/${ano}`;
        trilha.textContent = `${ano} › ${numeroDoSemestre(ano, num)}º semestre`;
        btnNova.hidden = false;
        renderMaterias(semestreAtual);
    }
    window.scrollTo(0, 0);
}

// Vai pra uma tela. Se já estiver nela, só redesenha
function irPara(hash) {
    if (location.hash === hash) rotear();
    else location.hash = hash;
}

window.addEventListener("hashchange", () => {
    if (usuarioId) rotear();
});