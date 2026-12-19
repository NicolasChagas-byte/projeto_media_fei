const CHAVE = "minhas-medias:notas";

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