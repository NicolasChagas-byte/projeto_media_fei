// Cada matéria é um bloco. Pesos somam 1 (100%).
// "quantidade" só entra quando o item é a média de várias atividades.
// Modelo pra copiar:
// {
//   nome: "Nome completo da matéria",
//   temP3: true,
//   avaliacoes: [
//     { id: "p1", nome: "P1", peso: 0.4 },
//     { id: "p2", nome: "P2", peso: 0.4 },
//     { id: "ativ", nome: "Atividade", peso: 0.2, quantidade: 2 },
//   ],
// },

const MATERIAS = [
    {
        nome: "CCM100 - ARQUITETURA E ORGANIZAÇÃO DE COMPUTADORES",
        temP3: true,
        avaliacoes: [
            { id: "p1", nome: "P1", peso: 0.2 },
            { id: "p2", nome: "P2", peso: 0.6 },
            { id: "ativ", nome: "Atividade", peso: 0.2 },
        ],
    },

    {
        nome: "CCP020 - DIGITAL EXPERIENCE ULTIMATE",
        temP3: true,
        avaliacoes: [
            { id: "p1", nome: "P1", peso: 0.3 },
            { id: "p2", nome: "P2", peso: 0.4 },
            { id: "pj", nome: "Projeto", peso: 0.2 },
            { id: "lb", nome: "Laboratório", peso: 0.1, quantidade: 2 },
        ],
    },

    {
        nome: "CCP230 - Desenvolvimento de Algoritmos",
        temP3: true,
        avaliacoes: [
            { id: "p1", nome: "P1", peso: 0.3 },
            { id: "p2", nome: "P2", peso: 0.4 },
            { id: "pj", nome: "Projeto", peso: 0.2 },
            { id: "lb", nome: "Laboratório", peso: 0.1, quantidade: 2 },
        ],
    },

    {
        nome: "CSJ065 - LEITURA E PENSAMENTO CRITICO",
        temP3: true,
        avaliacoes: [
            { id: "ativ1", nome: "Atividade 1", peso: 0.4 },
            { id: "ativ2", nome: "Atividade 2", peso: 0.4 },
            { id: "atviS", nome: "Atividade em SALA", peso: 0.2 },
        ],
    },

    {
        nome: "MAC210 - CÁLCULO DIFERENCIAL E INTEGRAL",
        temP3: true,
        avaliacoes: [
            { id: "p1", nome: "P1", peso: 0.4 },
            { id: "p2", nome: "P2", peso: 0.5 },
            { id: "ativ", nome: "Atividade", peso: 0.1, quantidade: 2 },
        ],
    },

    {
        nome: "MAG120 - CÁLCULO VETORIAL E GEOMETRIA ANALÍTICA",
        temP3: true,
        avaliacoes: [
            { id: "p1", nome: "P1", peso: 0.4 },
            { id: "p2", nome: "P2", peso: 0.6 },
        ],
    },
];