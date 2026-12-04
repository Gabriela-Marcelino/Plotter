var LISTA_STATUS = [
  { valor: "nao_escrito", nome: "Não escrito", contaNoProgresso: false },
  { valor: "escrevendo", nome: "Escrevendo", contaNoProgresso: false },
  { valor: "a_revisar", nome: "A revisar", contaNoProgresso: true },
  { valor: "concluido", nome: "Concluído", contaNoProgresso: true },
  { valor: "publicado", nome: "Publicado", contaNoProgresso: true },
];

var CAPITULOS_POR_PAGINA = 16;

var filtroStatus = ""; 
var mostrarTodos = false; 

var capitulos = [];


function estaNaLista(valor, lista) {
  for (var i = 0; i < lista.length; i++) {
    if (lista[i] == valor) {
      return true;
    }
  }
  return false;
}

function nomeDoStatus(valor) {
  for (var i = 0; i < LISTA_STATUS.length; i++) {
    if (LISTA_STATUS[i].valor == valor) {
      return LISTA_STATUS[i].nome;
    }
  }
  return "";
}

function statusContaNoProgresso(valor) {
  for (var i = 0; i < LISTA_STATUS.length; i++) {
    if (LISTA_STATUS[i].valor == valor) {
      return LISTA_STATUS[i].contaNoProgresso;
    }
  }
  return false;
}

function gerarIniciais(nome) {
  var ignorar = ["a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "na", "no"];
  var palavras = nome.split(" "); // separa o nome em um vetor de palavras
  var iniciais = "";

  for (var i = 0; i < palavras.length && iniciais.length < 2; i++) {
    var palavra = palavras[i];
    if (palavra != "" && !estaNaLista(palavra.toLowerCase(), ignorar)) {
      iniciais = iniciais + palavra[0].toUpperCase();
    }
  }

  if (iniciais == "") {
    for (var j = 0; j < palavras.length && iniciais.length < 2; j++) {
      if (palavras[j] != "") {
        iniciais = iniciais + palavras[j][0].toUpperCase();
      }
    }
  }

  return iniciais;
}

function doisDigitos(numero) {
  if (numero < 10) {
    return "0" + numero;
  } else {
    return "" + numero;
  }
}

function textoCenas(quantidade) {
  if (quantidade == 1) {
    return quantidade + " cena";
  } else {
    return quantidade + " cenas";
  }
}

function preencherMenuUsuario() {
  var nome = sessionStorage.NOME_USUARIO;
  if (nome == undefined || nome == "") {
    nome = "Usuário";
  }
  nome_usuario_menu.innerHTML = nome;
  inicial_usuario_menu.innerHTML = nome[0].toUpperCase();
}

function lerIdDaUrl() {
  var parametros = window.location.search; // "?id=7"
  var posicao = parametros.indexOf("id="); // onde começa o "id="

  if (posicao == -1) {
    return ""; // não tem id no endereço
  }
  var id = "";
  var i = posicao + 3;
  while (i < parametros.length && parametros[i] != "&") {
    id = id + parametros[i];
    i++;
  }
  return id;
}

var idHistoria = lerIdDaUrl();

function carregarHistoria() {
  fetch("/historias/buscar/" + idHistoria)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (resultado) {
          if (resultado.length == 0) {
            window.location.href = "historias.html";
          } else {
            renderizarCabecalho(resultado[0]);
          }
        });
      } else {
        titulo_historia.innerHTML = "Não foi possível carregar a história.";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      titulo_historia.innerHTML = "Erro ao conectar com o servidor.";
    });
}

function renderizarCabecalho(historia) {
  document.title = historia.nome + " · Plotter";

  if (historia.capa) {
    area_capa_historia.innerHTML =
      "<div class='capa_cabecalho_historia'>" +
      "<img src='" + historia.capa + "' alt='Capa da história'>" +
      "</div>";
  } else {
    var corCapa = "#6b4bc0";
    if (historia.cor) {
      corCapa = historia.cor;
    }

    area_capa_historia.innerHTML =
      "<div class='capa_cabecalho_historia' style='--cor-historia: " + corCapa + "'>" +
      "<span class='iniciais_cabecalho_historia'>" + gerarIniciais(historia.nome) + "</span>" +
      "</div>";
  }

  titulo_historia.innerHTML = historia.nome;

  var textoSelo = historia.classificacao;
  if (historia.classificacao == "livre") {
    textoSelo = "L";
  }
  area_selo_historia.innerHTML =
    "<span class='selo_classificacao_historia' data-classificacao='" + historia.classificacao + "'>" +
    textoSelo +
    "</span>";

  if (historia.nomeMundo) {
    area_mundo_historia.innerHTML =
      "<div class='mundo_cabecalho_historia'>" +
      "<img src='../Img/Dashboard/icon-mundos.svg' alt=''>" +
      "<p>" + historia.nomeMundo + "</p>" +
      "</div>";
  } else {
    area_mundo_historia.innerHTML = "";
  }

  botao_editar_historia.href = "historia-formulario.html?id=" + idHistoria;

  if (historia.temPlot == 1) {
    area_botao_novo_capitulo.innerHTML = "";
  } else {
    area_botao_novo_capitulo.innerHTML =
      "<button type='button' class='botao_novo_capitulo' onclick='criarNovoCapitulo()'>" +
      "<img src='../Img/Historia/icon-mais.svg' alt=''>" +
      "<span>Capítulo</span>" +
      "</button>";
  }
}



function carregarGeneros() {
  fetch("/historias/generos/" + idHistoria)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (generos) {
          var html = "";
          for (var i = 0; i < generos.length; i++) {
            html += "<li class='tag_genero_historia'>" + generos[i].nome + "</li>";
          }
          lista_generos_cabecalho_historia.innerHTML = html;
        });
      }
    })
    .catch(function (erro) {
      console.log(erro);
    });
}



function carregarCapitulos() {
  fetch("/capitulos/listar/" + idHistoria)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (resultado) {
          capitulos = resultado; // guarda na variável global
          renderizarCapitulos();
        });
      } else {
        area_mensagem_sem_capitulos.innerHTML =
          "<p class='mensagem_sem_capitulos'>Não foi possível carregar os capítulos.</p>";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      area_mensagem_sem_capitulos.innerHTML =
        "<p class='mensagem_sem_capitulos'>Erro ao conectar com o servidor.</p>";
    });
}



function renderizarProgresso() {
  var total = capitulos.length;
  var feitos = 0;
  var publicados = 0;

  for (var i = 0; i < capitulos.length; i++) {
    if (statusContaNoProgresso(capitulos[i].status)) {
      feitos++;
    }
    if (capitulos[i].status == "publicado") {
      publicados++;
    }
  }

  
  var porcentagem = 0;
  if (total > 0) {
    porcentagem = Math.round((feitos / total) * 100);
  }

  var textoPublicados = " publicados";
  if (publicados == 1) {
    textoPublicados = " publicado";
  }

  valor_progresso_historia.innerHTML = feitos + " / " + total + " capítulos";
  area_barra_progresso_historia.innerHTML =
    "<div class='preenchimento_progresso_historia' style='--progresso: " + porcentagem + "%'></div>";
  detalhe_progresso_historia.innerHTML =
    porcentagem + "% concluído · " + publicados + textoPublicados;
}


function renderizarFiltros() {
  if (capitulos.length == 0) {
    filtros_status_capitulos.innerHTML = "";
    return;
  }

  var html = "";

  for (var s = 0; s < LISTA_STATUS.length; s++) {
    var status = LISTA_STATUS[s];

    var quantidade = 0;
    for (var c = 0; c < capitulos.length; c++) {
      if (capitulos[c].status == status.valor) {
        quantidade++;
      }
    }

    var ativo = "false";
    if (status.valor == filtroStatus) {
      ativo = "true";
    }

    html +=
      "<button type='button' class='filtro_status_capitulo' data-status='" + status.valor + "' aria-pressed='" + ativo + "'" +
      " onclick=\"filtrarPorStatus('" + status.valor + "')\">" +
      "<span class='bolinha_status'></span>" +
      "<span class='nome_filtro_status'>" + status.nome + "</span>" +
      "<span class='contador_filtro_status'>" + quantidade + "</span>" +
      "</button>";
  }

  filtros_status_capitulos.innerHTML = html;
}

function filtrarPorStatus(status) {
  if (filtroStatus == status) {
    filtroStatus = "";
  } else {
    filtroStatus = status;
  }
  mostrarTodos = false; // volta para a primeira página
  renderizarCapitulos();
}

function criarCardCapitulo(capitulo) {
  var rotuloNumero = "Capítulo " + doisDigitos(capitulo.numero);

  var titulo = rotuloNumero;
  if (capitulo.titulo) {
    titulo = capitulo.titulo;
  }

  return (
    "<a href='capitulo.html?historia=" + idHistoria + "&capitulo=" + capitulo.idCapitulo + "'" +
    " class='card_capitulo' data-status='" + capitulo.status + "'>" +
    "<div class='cabecalho_card_capitulo'>" +
    "<span class='etiqueta_status_capitulo'>" +
    "<span class='bolinha_status'></span>" +
    "<span class='texto_status_capitulo'>" + nomeDoStatus(capitulo.status) + "</span>" +
    "</span>" +
    "<p class='numero_card_capitulo'>" + rotuloNumero + "</p>" +
    "</div>" +
    "<h3 class='titulo_card_capitulo'>" + titulo + "</h3>" +
    "<div class='rodape_card_capitulo'>" +
    "<img src='../Img/Historia/icon-cenas.svg' alt=''>" +
    "<p class='contagem_cenas_card_capitulo'>" + textoCenas(capitulo.qtdCenas) + "</p>" +
    "</div>" +
    "</a>"
  );
}

function renderizarCapitulos() {
  renderizarProgresso();
  renderizarFiltros();

  var filtrados = [];
  for (var i = 0; i < capitulos.length; i++) {
    if (filtroStatus == "" || capitulos[i].status == filtroStatus) {
      filtrados.push(capitulos[i]);
    }
  }

  var quantidadeVisivel = filtrados.length;
  if (!mostrarTodos && filtrados.length > CAPITULOS_POR_PAGINA) {
    quantidadeVisivel = CAPITULOS_POR_PAGINA;
  }

  var htmlGrade = "";
  for (var j = 0; j < quantidadeVisivel; j++) {
    htmlGrade += criarCardCapitulo(filtrados[j]);
  }
  grade_capitulos.innerHTML = htmlGrade;

  if (capitulos.length == 0) {
    area_mensagem_sem_capitulos.innerHTML =
      "<p class='mensagem_sem_capitulos'>Esta história ainda não tem capítulos. Escolha um plot ou crie o primeiro capítulo.</p>";
  } else {
    area_mensagem_sem_capitulos.innerHTML = "";
  }

  if (filtrados.length == 0) {
    rodape_capitulos.innerHTML = "";
  } else {
    var htmlRodape = "<p>Mostrando " + quantidadeVisivel + " de " + filtrados.length + " capítulos ·</p>";

    if (filtrados.length > CAPITULOS_POR_PAGINA) {
      var textoBotao = "Ver todos";
      if (mostrarTodos) {
        textoBotao = "Ver menos";
      }
      htmlRodape +=
        "<button type='button' class='botao_ver_todos_capitulos' onclick='alternarVerTodos()'>" +
        textoBotao +
        "</button>";
    }

    rodape_capitulos.innerHTML = htmlRodape;
  }
}

function alternarVerTodos() {
  mostrarTodos = !mostrarTodos;
  renderizarCapitulos();
}


function criarNovoCapitulo() {
  var maiorNumero = 0;
  for (var i = 0; i < capitulos.length; i++) {
    if (capitulos[i].numero > maiorNumero) {
      maiorNumero = capitulos[i].numero;
    }
  }

  fetch("/capitulos/criar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idHistoriaServer: idHistoria,
      numeroServer: maiorNumero + 1,
    }),
  })
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (novo) {
          // vai direto para o editor do capítulo (tela 5)
          window.location.href = "capitulo.html?historia=" + idHistoria + "&capitulo=" + novo.idCapitulo;
        });
      } else {
        alert("Não foi possível criar o capítulo.");
      }
    })
    .catch(function (erro) {
      console.log(erro);
      alert("Erro ao conectar com o servidor.");
    });
}



if (idHistoria == "") {
  window.location.href = "historias.html";
} else {
  preencherMenuUsuario(); // menu lateral
  carregarHistoria(); // capa, nome, selo, mundo, botões
  carregarGeneros(); // tags de gênero
  carregarCapitulos(); // progresso + filtros + cards
}
