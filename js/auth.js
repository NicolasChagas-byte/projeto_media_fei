const telaLogin = document.getElementById("tela-login");
const conteudo = document.getElementById("conteudo");
const formLogin = document.getElementById("form-login");
const erroLogin = document.getElementById("erro-login");

async function entrar(usuario) {
    usuarioId = usuario.id;
    try {
        await carregarDoBanco();
        await migrarLocalSeBancoVazio();
    } catch (e) {
        telaLogin.hidden = false;
        erroLogin.textContent = "Erro ao carregar seus dados: " + e.message;
        return;
    }
    telaLogin.hidden = true;
    conteudo.hidden = false;
    rotear();
}

formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    erroLogin.textContent = "";
    const { data, error } = await db.auth.signInWithPassword({
        email: document.getElementById("login-email").value.trim(),
        password: document.getElementById("login-senha").value,
    });
    if (error) {
        erroLogin.textContent =
            error.message === "Invalid login credentials"
            ? "E-mail ou senha incorretos."
            : "Erroa ao entrar: " + error.message;
        return;
    }
    entrar(data.user);
});

document.getElementById("btn-sair").addEventListener("click", async () => {
    enviarPendentes();
    await db.auth.signOut();
    location.reload();
});

// Ao abrir o site: já está logado de antes?
(async () => {
    const { data } = await db.auth.getSession();
    if (data.session) entrar(data.session.user);
    else telaLogin.hidden = false;
})();