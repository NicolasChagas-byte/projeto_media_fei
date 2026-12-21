const dlg = document.getElementById("dlg-materia");
const form = document.getElementById("form-materia");
const linhas = document.getElementById("linhas");
const erro = document.getElementById("erro");
const campoP3 = document.getElementById("f-p3");
const caixaSub = document.getElementById("f-sub");

let editandoId = null; // null = cadastrando matéria nova; senão, o id da matéria sendo editada

// "Projeto Final" vira "projetofinal". Esse é o nome que a fórmula usa
function idDe(nome) {
    return gerarId(nome).replace(/-/g, "");
}

function mostrarErro(msg) {
    erro.textContent = msg;
}

function adicionarLinha(nome = "", peso = "", qtd = "", id = "") {
    const div = document.createElement("div");
    div.className = "linha";
    if (id) div.dataset.id = id; // id original, mantido mesmo se o nome mudar
    div.innerHTML = `
        <input class="l-nome" placeholder="Nome (ex.: P1)">
        <input class="l-peso" type="number" min="0" max="100" step="0.1" placeholder="Peso %">
        <input class="l-qtd" type="number" min="1" step="1" placeholder="Qtd.">
        <button type="button" class="l-remover">✕</button>`;
    div.querySelector(".l-nome").value = nome;
    div.querySelector(".l-peso").value = peso;
    div.querySelector(".l-qtd").value = qtd;
    div.querySelector(".l-remover").addEventListener("click", () => {
        div.remove();
        atualizarIds();
    });
    linhas.appendChild(div);
}

function lerAvaliacoes() {
    return [ ...linhas.querySelectorAll(".linha")].map((l) => {
        const nome = l.querySelector(".l-nome").value.trim();
        const peso = l.querySelector(".l-peso").value;
        const qtd = l.querySelector(".l-qtd").value;
        const av = { id: l.dataset.id || idDe(nome), nome };
        if (peso !== "") av.peso = Number(peso) / 100;
        if (qtd !== "" && Number(qtd) > 1) av.quantidade = Number(qtd);
        return av;
    });
}

// Mostra os nomes que podem ser usados na fórmula
function atualizarIds() {
    const ids = expandir({ avaliacoes: lerAvaliacoes() }).map((a) => a.id);
    document.getElementById("ids").textContent = ids.join(", ") || "(nenhum ainda)";
}

// Sem argumento: matéria nova. Com uma matéria: modo edição.
function abrirFormulario(materia = null) {
    editandoId = materia ? materia.id : null;
    form.reset();
    linhas.innerHTML = "";

    document.getElementById("titulo-form").textContent = materia
        ? "Editar matéria"
        : "Nova matéria";
    
    const modo = materia && materia.formula ? "formula" : "ponderada";
    form.querySelector(`input[name="modo"][value="${modo}"]`).checked = true;
    form.dataset.modo = modo;

    if (materia) {
        document.getElementById("f-nome").value = materia.nome;
        document.getElementById("f-semestre").value = materia.semestre;
        document.getElementById("f-formula").value = materia.formula ?? "";
        for (const a of materia.avaliacoes) {
            adicionarLinha(
                a.nome,
                a.peso !== undefined ? +(a.peso * 100).toFixed(2) : "",
                a.quantidade ?? "",
                a.id
            );
        }
        campoP3.checked = materia.temP3;
        const alvos = materia.substitui ?? ["p1", "p2"];
        caixaSub.querySelectorAll("input").forEach((i) => {
            i.checked = alvos.includes(i.value);
        });
    } else {
        document.getElementById("f-semestre").value = semestreAtual ?? "2026.2";
        adicionarLinha("P1");
        adicionarLinha("P2"); 
    }

    caixaSub.hidden = !campoP3.checked;
    mostrarErro("");
    atualizarIds();
    dlg.showModal();
}

document.getElementById("btn-nova").addEventListener("click", () => abrirFormulario());
document.getElementById("btn-cancelar").addEventListener("click", () => dlg.close());
document.getElementById("btn-add-linha").addEventListener("click", () => {
    adicionarLinha();
    atualizarIds();
});
linhas.addEventListener("input", atualizarIds);
campoP3.addEventListener("change", () => {
    caixaSub.hidden = !campoP3.checked;
});
form.querySelectorAll('input[name="modo"]').forEach((r) => {
    r.addEventListener("change", () => {
        form.dataset.modo = r.value;
    });
});

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = document.getElementById("f-nome").value.trim();
    const semestre = document.getElementById("f-semestre").value;
    const modo = form.dataset.modo;
    const avaliacoes = lerAvaliacoes();
    const ids = expandir({ avaliacoes }).map((a) => a.id);

    if (!nome) return mostrarErro("Escreva o nome da matéria.");
    if (
        carregarMaterias().some(
            (m) => m.id !== editandoId && gerarId(m.nome) === gerarId(nome)
        )
    ) {
        return mostrarErro("Já existe uma matéria com esse nome.");
    }
    if (avaliacoes.length === 0) return mostrarErro("Adicione pelo menos uma avaliação.");
    for (const a of avaliacoes) {
        if (!/^[a-z][a-z0-9]*$/.test(a.id)) {
            return mostrarErro(`Nome de avaliação inválido: "${a.nome}". Use letras e números, começando por letras.`)
        }
    }
    if (new Set(ids).size !== ids.length) {
        return mostrarErro("Há avaliações com o mesmo nome.");
    }

    let formula;
    if (modo === "ponderada") {
        if (avaliacoes.some((a) => a.peso === undefined)) {
            return mostrarErro("Preencha o peso de todas as avaliações.")
        }
        const total = avaliacoes.reduce((s, a) => s + a.peso, 0);
        if (Math.abs(total - 1) > 0.001) {
            return mostrarErro(`Os pesos somam ${(total * 100).toFixed(1)}%. Precisam somar 100%.`)
        }
    } else {
        avaliacoes.forEach((a) => delete a.peso);
        formula = document.getElementById("f-formula").value.trim();
        if (!formula) return mostrarErro("Escreva a fórmula.");
        try {
            const escopo = {};
            ids.forEach((i) => (escopo[i] = 1));
            const r = math.evaluate(formula, escopo);
            if (typeof r !== "number" || !isFinite(r)) throw new Error("o resultado não é um número");
        } catch (err) {
            return mostrarErro("Fórmula inválida: " + err.message);
        }
    }

    const temP3 = campoP3.checked;
    let substitui;
    if (temP3) {
        substitui = [...caixaSub.querySelectorAll("input:checked")].map((i) => i.value);
        if (substitui.length === 0) return mostrarErro("Marque o que a P3 substitui.");
        for (const s of substitui) {
            if (!ids.includes(s)) {
                return mostrarErro(`A P3 substitui a ${s.toUpperCase()}, mas essa avaliação não está na lista.`);
            }
        }
    }

    // Matéria nova: id vem do nome (e ganha sufixo se já estiver em uso)
    let id = editandoId;
    if (!id) {
        const usados = new Set(carregarMaterias().map((m) => m.id));
        const base = gerarId(nome);
        id = base;
        let n = 2;
        while (usados.has(id)) id = `${base}-${n++}`;
    }

    const materia = { id, nome, semestre, temP3, avaliacoes };
    if (temP3) materia.substitui = substitui;
    if (formula) materia.formula = formula;

    let cartao;
    if (editandoId) {
        atualizarMateria(materia);
    } else {
        adicionarMateria(materia);
    }

    dlg.close();

    // Vai pro semestre da matéria (pode ser outro, se você mudou no formulário)
    const [ano, num] = semestre.split(".");
    irPara(`#/${ano}/${num}`);
    setTimeout(() => {
        const cartao = document.querySelector(`[data-materia="${id}"]`);
        if (cartao) cartao.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
});