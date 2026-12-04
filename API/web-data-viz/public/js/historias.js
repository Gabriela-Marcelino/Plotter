var idUsuario = sessionStorage.ID_USUARIO;


function preencherMenuUsuario() {
  var nome = sessionStorage.NOME_USUARIO || "Usuário";
  document.getElementById("nome_usuario_menu").textContent = nome;
  document.getElementById("inicial_usuario_menu").textContent = nome.charAt(0).toUpperCase();
}

function gerarIniciais(nome) {
  var ignorar = ["a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "na", "no"];
  var todas = nome.trim().split(/\s+/);
  var uteis = todas.filter(function (palavra) { return ignorar.indexOf(palavra.toLowerCase()) == -1; });
  var base = uteis.length > 0 ? uteis : todas;
  return base.slice(0, 2).map(function (palavra) { return palavra.charAt(0).toUpperCase(); }).join("");
}

function mostrarMensagemLista(texto) {
  var aviso = document.getElementById("mensagem_lista_historias");
  aviso.textContent = texto;
  aviso.hidden = texto == "";
}



function criarCardHistoria(historia) {
  var fragmento = document.getElementById("template_card_historia").content.cloneNode(true);
  var card = fragmento.querySelector(".card_historia");

  card.href = "historia.html?id=" + historia.idHistoria;

  var blocoCapa = card.querySelector(".capa_card_historia");
  var imgCapa = card.querySelector(".img_capa_card_historia");
  var spanIniciais = card.querySelector(".iniciais_card_historia");

  if (historia.capa) {
    imgCapa.src = historia.capa;
    imgCapa.alt = "Capa de " + historia.nome;
  } else {
    blocoCapa.style.setProperty("--cor-historia", historia.cor || "#6b4bc0");
    spanIniciais.hidden = false;
    spanIniciais.textContent = gerarIniciais(historia.nome);
  }
  var selo = card.querySelector(".selo_classificacao_historia");
  selo.dataset.classificacao = historia.classificacao;
  selo.textContent = historia.classificacao == "livre" ? "L" : historia.classificacao;

  card.querySelector(".nome_card_historia").textContent = historia.nome;

  var listaGeneros = card.querySelector(".lista_generos_card_historia");
  historia.generos.forEach(function (genero) {
    var tag = document.getElementById("template_tag_genero_historia").content.cloneNode(true);
    tag.querySelector(".tag_genero_historia").textContent = genero;
    listaGeneros.appendChild(tag);
  });

  var botaoExcluir = card.querySelector(".botao_excluir_historia");
  botaoExcluir.title = "Excluir " + historia.nome;
  botaoExcluir.addEventListener("click", function (evento) {
    evento.preventDefault();
    evento.stopPropagation();
    excluirHistoria(historia, card);
  });

  return card;
}



function excluirHistoria(historia, card) {
  var confirmou = confirm(
    'Excluir "' + historia.nome + '"?\n\n' +
    "Os capítulos, gêneros e o moodboard desta história também serão apagados. Essa ação não pode ser desfeita."
  );
  if (!confirmou) return;

  fetch("/historias/excluir/" + historia.idHistoria, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idUsuarioServer: idUsuario }),
  })
    .then(function (resposta) {
      if (resposta.ok) {
        card.remove(); // tira o card da tela sem precisar recarregar
      } else {
        alert("Não foi possível excluir a história.");
      }
    })
    .catch(function (erro) {
      console.log(erro);
      alert("Erro ao conectar com o servidor.");
    });
}


function carregarHistorias() {
  fetch("/historias/listar/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(renderizarHistorias);
      } else {
        mostrarMensagemLista("Não foi possível carregar suas histórias.");
      }
    })
    .catch(function (erro) {
      console.log(erro);
      mostrarMensagemLista("Erro ao conectar com o servidor.");
    });
}

function renderizarHistorias(historias) {
  var grade = document.getElementById("grade_historias");
  var cardNovaHistoria = document.getElementById("card_nova_historia");

  grade.querySelectorAll(".card_historia").forEach(function (card) { card.remove(); });
  mostrarMensagemLista("");

  historias.forEach(function (historia) {
    grade.insertBefore(criarCardHistoria(historia), cardNovaHistoria);
  });
}


preencherMenuUsuario();
carregarHistorias();
