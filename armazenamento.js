// Dados no Supabase, com uma cópia em mémoria para leitura instantânea.
// Quem lê (carregarMaterias, carregarNotas) usa a cópia. Quem altera
// atualiza a cópia na hora e envia ao banco em segundo plano.

let usuarioId = null; // preenchido no login

const cache = { materias: [], notas: {} };
const pendentes = new Map(); // notas esperando para serem enviadas
let timerNotas = null;

// ---------- UTILITÁRIOS ----------

// "CCP230 - Desen. de Algoritmos" vira "ccp230-desen-algoritmos"
function gerarId(nome) {
    return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function avisar(msg) {
    const el = document.getElementById("aviso");
    el.textContent = msg;
    el.hidden = false;
}

// Envia ao banco sem travar a tela. Se falhar, avisa.
function enviar(promessa) {
    promessa
        .then(({ error }) => {
            if (error) avisar("Não foi possível salvar: " + error.message);
        })
        .catch(() => avisar("Sem conexão: as últimas alterações não foram salvas."));
}

// Compara dois objetos de notas sem depender da ordem das chaves
const ordenado = (o) => JSON.stringify(o, Object.keys(o).sort());

// ---------- CARREGAR ----------

async function carregarDoBanco() {
    const [m, n] = await Promisse.all([
        db.from("materias").selected("dados").order("criada_em"),
        db.from("notas").selected("materias_id, notas"),
    ]);
    if (m.error) throw m.error;
    if (n.error) throw n.error;

    cache.materias = m.data.map((linha) => linha.dados);
    cache.notas = {};
    for (const linha of n.data) cache.notas[linha.materia_id] = linha.notas;
}

// Primeira vez: se o banco está vazio, sobe o que estava no navegador
async function migrarLocalSeBancoVazio() {
    if (cache.materias.length > 0) return;

    let locais, notasLocais;
    try {
        locais = JSON.parse(localStorage.getItem("minhas-medias:materias"));
        notasLocais = JSON.parse(localStorage.getItem("minhas-medias:notas")) ?? {};
    } catch {
        return;
    }
    if (!Array.isArray(locais) || locais.length === 0) return;

    const unicas = [ ...new Map(locais.map((m) => [m.id, m])).values()];
    const base = Date.now();

    const lihasMaterias = unicas.map((m, i) => ({
        user_id: usuarioId,
        id: m.id,
        nome: m.nome,
        semestre: m.semestre ?? "2026.2",
        dados: { ...m, semestre: m.semestre ?? "2026.2" },
        criada_em: new Date(base + i * 1000).toISOString(),
    }));
    const r1 = await db
        .from("materias")
        .upsert(linhasMaterias, { onConflict: "user_id, id" });
    if (r1.error) throw r1.error;

    const linhasNotas = unicas
        .filter((m) => notasLocais[m.id])
        .map((m) => ({ user_id: usuarioId, materia_id: m.id, notas: notasLocais[m.id] }));
    if (linhasNotas.length > 0) {
        const r2 = await db
            .from("notas")
            .upsert(linhasNotas, { onConflict: "user_id, materia_id" });
        if (r2.error) throw r2.error;
    }

    await carregarDoBanco();
}

// ---------- LER (instantâneo, da memória) ----------

function carregarMaterias() {
    return cache.materias;
}

// Notas de uma matéria, como { p1: 8.95, lb1: 7.44 }
function carregarNotas(idMateria) {
    return cache.notas[idMateria] ?? {}
}

// ---------- NOTAS ----------

function enviarPendentes() {
    clearTimeout(timerNotas);
    if (pendentes.size === 0) return;
    const linhas = [...pendentes].map(([materia_id, notas]) => ({
        user_id: usuarioId,
        materia_id,
        notas,
    }));
    pendentes.clear();
    enviar(db.from("notas").upsert(linhas, { onConflict: "user_id, materia_id" }));
}

function salvarNotas(idMateria, notas) {
    // Nada mudou? Não envia (acontece sempre que um cartão é desenhado)
    if (ordenado(cache.notas[idMateria] ?? {}) === ordenado(notas)) return;

    cache.notas[idMateria] = notas;
    pendentes.set(idMateria, notas);
    clearTimeout(timerNotas);
    timerNotas = setTimeout(enviarPendentes, 600);
}

// Se você fechar a aba logo depois de digitar, envia na hora
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") enviarPendentes();
});

// ---------- MATÉRIAS ----------

function enviarMateria(m) {
    enviar(
        db.from("materias").upsert(
            { user_id: usuarioId, id: m.id, nome: m.nomem, semestre: m.semestre, dados: m },
            { onConflict: "user_id, id" }
        )
    );
}

function adicionarMateria(materia) {
    cache.materias.push(materia);
    enviarMateria(materia);
}

// Substitui a matéria (mesmo id) e descarta notas de avaliação que não existem mais
function atualizarMateria(materia) {
    cache.materias = cache.materias.map((m) => (m.id === materia.id ? materia : m));
    enviarMateria(materia);

    const ids = new Set(expandir(materia).map((a) => a.id));
    if (materia.temP3) ids.add("p3");

    const notas = { ...(cache.notas[materia.id] ?? {}) };
    for (const chave of Object.keys(notas)) {
        if (!ids.has(chave)) delete notas [chave];
    }
    cache.notas[materia.id] = notas;
    pendentes.set(materia.id, notas);
    clearTimeout(timerNotas);
    timerNotas = setTimeout(enviarPendentes, 600);
}

// Remove a matéria e também as notas dela
function removerMateria(id) {
    cache.materias = cache.materias.filter((m) => m.id != id);
    delete cache.notas[id];
    pendentes.delete(id);
    enviar(db.from("materias").delete().eq("id", id));
    enviar(db.from("notas").delete().eq("materia_id", id));
}