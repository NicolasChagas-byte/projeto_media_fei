const lista = document.getElementById("lista");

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
        if (!confirm(`Excluir "${materia.nome}" e todas as notas dela`)) return;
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
    cartao.querySelector(".media").textContent = m.toFixed(2);

    const status = cartao.querySelector(".status");
    if (m >= MEDIA_ALVO) {
        status.textContent = "Acima de 5 ✓";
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

for (const materia of carregarMaterias()) {
    lista.appendChild(criarCartao(materia));
}