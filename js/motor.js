const MEDIA_ALVO = 5;
const TOLERANCIA = 1e-9;

// Pega "Laboratorio" (quantidade 2) em Laboratorio 1 e Laboratorio 2
function expandir(materia){
    return materia.avaliacoes.flatMap((a) => {
        if (!a.quantidade) return [a];
        return Array.from({ length: a.quantidade }, (_, i) => ({
            id: `${a.id}${i + 1}`,
            nome: `${a.nome} ${i + 1}`,
            peso: a.peso / a.quantidade,
        }))
    })
}

// notas é um objeto como { p1: 8.95, lb1: 7.44 }. O que nao esta lá conta como 0
function media(materia, notas){
    // Fórmula em texto (ex: "sqrt(p1 * pj)") ou média ponderada
    const calcular = materia.formula
        ? (n) => {
            const escopo = {};
            for (const a of expandir(materia)) escopo[a.id] = n[a.id] ?? 0;
            return math.evaluate(materia.formula, escopo);
        }
        : (n) => {
            const avs = expandir(materia);
            const soma = avs.reduce((s, a) => s + a.peso * (n[a.id] ?? 0), 0);
            const pesoTotal = avs.reduce((s, a) => s + a.peso, 0);
            return soma / pesoTotal;
        };
    
    let melhor = calcular(notas);

    // P3 substitui as provas listadas em "substitui" (padrao: P1 ou P2)
    if (materia.temP3 && notas.p3 != null) {
        const alvos = materia.substitui ?? ["p1", "p2"];
        for (const id of alvos) {
            melhor = Math.max(melhor, calcular({ ...notas, [id]: notas.p3 }));
        }
    }
    return melhor;
}

// Média atingida? Ignora só o erro minúsculo de contas com decimais
function atingiu(m) {
    return m >= MEDIA_ALVO - TOLERANCIA;
}

// Texto da média com 2 casas. Nunca mostra "5.00" se a média ainda não chegou em 5
function formatarMedia(m) {
    if (!atingiu(m) && m.toFixed(2) === "5.00") return "4.99";
    return m.toFixed(2);
}

// Menor nota em 'id' para chegar na media alvo.
// Retorna 0 se já passou e null se é impossivel
function notaNecessaria(materia, notas, id) {
    const passa = (x) => atingiu(media(materia, { ...notas, [id]: x }));

    if (passa(0)) return 0;
    if (!passa(10)) return null;

    let baixo = 0, alto = 10;
    for (let i = 0; i < 30; i++) {
        const meio = (baixo + alto) / 2;
        if (passa(meio)) alto = meio;
        else baixo = meio;
    }
    return Math.ceil(alto * 100) / 100;
}
