# Minhas Médias

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)

Site pessoal para acompanhar as notas da faculdade e descobrir **quanto preciso tirar em cada prova ou atividade para chegar à média 5**.

Nasceu de um problema real: a planilha que eu usava só mostrava a média atual, e eu queria o caminho inverso, ou seja, dado o que já tirei, quanto falta.

🔗 **Site:** https://nicolaschagas-byte.github.io/projeto_media_fei/ (acesso com login)

![Tela de matérias](docs/screenshot.png)

## Funcionalidades

- **Média em tempo real:** cada matéria tem seu cartão, e a média atualiza enquanto as notas são digitadas
- **Quanto falta:** para cada avaliação pendente, mostra a nota mínima necessária para atingir a média 5
- **Prova substitutiva (P3):** substitui a P1 ou a P2 quando isso melhora a média, com a regra configurável por matéria
- **Fórmulas diferentes por matéria:** média ponderada com pesos, ou uma fórmula própria (por exemplo, `sqrt(p1 * pj)`)
- **Grupos de atividades:** itens como "2 laboratórios" valem a média das atividades do grupo
- **Navegação por ano e semestre:** de 2026 a 2029, com ✓ nas matérias aprovadas e sem expor as médias na listagem
- **Cadastro, edição e exclusão de matérias** direto no site, sem mexer no código
- **Login e salvamento na nuvem:** as notas ficam guardadas e podem ser acessadas de qualquer aparelho

## Como o cálculo funciona

Na média ponderada, cada avaliação tem um peso e a média é a soma de `peso × nota` dividida pela soma dos pesos. Notas que ainda não saíram valem 0, então a média mostrada é sempre a pior hipótese.

Para descobrir a nota necessária, o programa **não usa uma fórmula diferente por matéria**. Como a média só sobe quando a nota sobe, ele faz uma **busca binária** entre 0 e 10 até achar o menor valor que atinge a média 5. Isso funciona igual para média ponderada, fórmulas próprias e para a P3.

A média é exata, sem arredondar para cima: 4,99 continua abaixo de 5. Só se ignora o erro minúsculo de ponto flutuante (por exemplo, `4.999999999999` que na verdade é 5).

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Interface | HTML, CSS e JavaScript puro (sem framework) |
| Fórmulas escritas como texto | [math.js](https://mathjs.org/) |
| Banco de dados e login | [Supabase](https://supabase.com/) (PostgreSQL + Auth) |
| Hospedagem | GitHub Pages |

## Estrutura do projeto

```
projeto_media_fei/
├── index.html            # Página única, com as telas de login, anos, semestres e matérias
├── css/
│   └── style.css         # Estilos
├── js/
│   ├── motor.js          # Cálculo da média e da nota necessária (sem nada de tela)
│   ├── supabase-config.js# URL e chave pública do Supabase
│   ├── armazenamento.js  # Leitura e gravação no banco, com cache em memória
│   ├── app.js            # Telas, navegação e cartões das matérias
│   ├── formulario.js     # Cadastro e edição de matéria
│   └── auth.js           # Login e logout
├── database/
│   └── schema.sql        # Tabelas e regras de segurança do banco
└── docs/
    └── screenshot.png    # Imagem usada neste README
```

O `motor.js` não depende de tela nem de banco, o que permite testar o cálculo isoladamente.

## Decisões técnicas

- **Cache em memória:** ao entrar, tudo é carregado do banco para a memória. A leitura é instantânea, e cada alteração é enviada ao Supabase em segundo plano.
- **Gravação das notas com atraso curto:** as notas são enviadas cerca de 600 ms depois da última digitação, e não a cada tecla, para não sobrecarregar o banco.
- **Fórmulas como texto, sem `eval`:** as fórmulas são guardadas como texto e calculadas pelo math.js, que não executa código arbitrário.
- **Ids estáveis nas avaliações:** ao editar uma matéria, cada avaliação mantém o id original. Assim dá para renomear "Projeto" sem perder a nota nem quebrar a fórmula.
- **Matérias como dados:** cada matéria é um objeto com pesos, regras e fórmula. Matérias com estruturas diferentes usam o mesmo motor de cálculo.

## Como rodar o seu próprio

O site foi pensado para uso pessoal, então para usar você precisa do seu próprio projeto no Supabase:

1. Clone o repositório:
   ```bash
   git clone https://github.com/NicolasChagas-byte/projeto_media_fei.git
   ```
2. Crie um projeto em [supabase.com](https://supabase.com/).
3. No **SQL Editor**, rode o conteúdo de `database/schema.sql`.
4. Em **Authentication › Users**, crie o seu usuário (e-mail e senha, com "Auto Confirm User" marcado) e desligue o cadastro público (**Allow new users to sign up**).
5. Em **Project Settings › API**, copie a **Project URL** e a chave **anon/publishable**, e coloque em `js/supabase-config.js`.
6. Abra o `index.html` com um servidor estático (por exemplo, a extensão **Live Server** do VS Code) e entre com o usuário criado.

## Segurança

- Cada linha do banco pertence a um usuário (`user_id`), e o **Row Level Security** só entrega ao usuário logado as linhas dele.
- A chave que fica no código é a pública (`anon`), que não dá acesso a dados sem login. A chave `service_role` **nunca** deve ser colocada no código.
- O cadastro público fica desligado, e as contas são criadas pelo painel.

## Próximos passos

- [ ] Gráfico da evolução das médias por semestre
- [ ] Média geral do curso
- [ ] Controle de presença
- [ ] Tela para trocar a senha dentro do site

## Autor

**Nicolas Chagas**, [@NicolasChagas-byte](https://github.com/NicolasChagas-byte)

Projeto pessoal desenvolvido durante a graduação em Ciência da Computação na FEI.