const CHAVE = "minhas-medias:notas";
const CHAVE_MATERIAS = "minhas-medias:materias";

function lerTudo() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) ?? {};
    } catch {
        return {};
    }
}

// Notas de uma materia, como { p1: 8.95, lb1: 7.44 }\
function carregarNotas(idMateria) {
    return lerTudo()[idMateria] ?? {};
}

function salvarNotas(idMateria, notas) {
    const tudo = lerTudo();
    tudo[idMateria] = notas;
    localStorage.setItem(CHAVE, JSON.stringify(tudo));
}

// "CCP230 - Desen. de Algoritmos" vira "ccp230-desenv-de-algoritmos"
function gerarId(nome) {
    return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function salvarMaterias(lista) {
    localStorage.setItem(CHAVE_MATERIAS, JSON.stringify(lista));
}

// Primeira vez: copia as materias do materias.js pro armazenamento
// e move as notas que estavam salvas pelo nome para o novo id
function semear() {
    const notas = lerTudo();
    const lista = MATERIAS.map((m) => {
        const id = gerarId(m.nome);
        if (notas[m.nome] && !notas[id]) {
            notas[id] = notas[m.nome];
            delete notas[m.nome];
        }
        return { ...m, id, semestre: "2026.2" };
    });
    localStorage.setItem(CHAVE, JSON.stringify(notas));
    salvarMaterias(lista);
    return lista;
}

function carregarMaterias() {
    try {
        const salvas = JSON.parse(localStorage.getItem(CHAVE_MATERIAS));
        if (salvas) return salvas;
    } catch {}
    return semear();
}

function adicionarMateria(materia) {
    const todas = carregarMaterias();
    todas.push(materia);
    salvarMaterias(todas);
}

function removerMateria(id) {
    salvarMaterias(carregarMaterias().filter((m) => m.id !== id));
    const tudo = lerTudo();
    delete tudo[id];
    localStorage.setItem(CHAVE, JSON.stringify(tudo));
}

function atualizarMateria(materia) {
    salvarMaterias(
        carregarMaterias().map((m) => (m.id === materia.id ? materia : m))
    );

    const ids = new Set(expandir(materia).map((a) => a.id));
    if (materia.temP3) ids.add("p3");

    const tudo = lerTudo();
    const notas = tudo[materia.id] ?? {};
    for (const chave of Object.keys(notas)) {
        if (!ids.has(chave)) delete notas[chave];
    }
    tudo[materia.id] = notas;
    localStorage.setItem(CHAVE, JSON.stringify(tudo));
}