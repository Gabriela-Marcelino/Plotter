var LISTA_STATUS = [
  { valor: "nao_escrito", nome: "Não escrito" },
  { valor: "escrevendo", nome: "Escrevendo" },
  { valor: "a_revisar", nome: "A revisar" },
  { valor: "concluido", nome: "Concluído" },
  { valor: "publicado", nome: "Publicado" },
];


var TAGS_PERMITIDAS = ["P", "DIV", "BR", "B", "STRONG", "I", "EM", "U"];

var SEGUNDOS_AUTOSALVAR = 3; 

var idUsuario = sessionStorage.ID_USUARIO; 

var parametros = new URLSearchParams(window.location.search);
var idHistoria = parametros.get("historia");
var idCapitulo = parametros.get("capitulo");

var capitulo = null;     
var statusAtual = "nao_escrito";
var alterado = false;   
var salvando = false;
var finalizarPendente = false;
var momentoSalvo = null;
var temporizadorAutosalvar = null;


var editor = document.getElementById("editor_texto_capitulo");
var inputTitulo = document.getElementById("ipt_titulo_capitulo");
var botaoStatus = document.getElementById("botao_status_capitulo");
var menuStatus = document.getElementById("menu_status_capitulo");
var textoStatus = document.getElementById("texto_status_capitulo");
var statusEditor = document.getElementById("status_editor_capitulo");
var contadorCenas = document.getElementById("contador_cenas_capitulo");




function preencherMenuUsuario() {
  var nome = sessionStorage.NOME_USUARIO || "Usuário";
  document.getElementById("nome_usuario_menu").textContent = nome;
  document.getElementById("inicial_usuario_menu").textContent = nome.charAt(0).toUpperCase();
}

function doisDigitos(numero) {
  return numero < 10 ? "0" + numero : "" + numero;
}

function nomeDoStatus(valor) {
  for (var i = 0; i < LISTA_STATUS.length; i++) {
    if (LISTA_STATUS[i].valor == valor) return LISTA_STATUS[i].nome;
  }
  return "";
}


function formatarNumero(numero) {
  return Number(numero).toLocaleString("pt-BR");
}

function textoTempoSalvo(segundos) {
  if (segundos < 60) return "salvo agora";
  var minutos = Math.floor(segundos / 60);
  if (minutos < 60) return "salvo há " + minutos + " min";
  var horas = Math.floor(minutos / 60);
  if (horas < 24) return "salvo há " + horas + " h";
  var dias = Math.floor(horas / 24);
  return dias == 1 ? "salvo há 1 dia" : "salvo há " + dias + " dias";
}


function criarMarcadorCena() {
  return document.getElementById("template_marcador_cena").content.firstElementChild.cloneNode(true);
}


function copiarPermitidos(origem, destino) {
  var filhos = origem.childNodes;
  for (var i = 0; i < filhos.length; i++) {
    var no = filhos[i];
    if (no.nodeType == Node.TEXT_NODE) {
      destino.appendChild(document.createTextNode(no.textContent));
    } else if (no.nodeType == Node.ELEMENT_NODE) {
      if (no.classList.contains("marcador_cena")) {
        destino.appendChild(criarMarcadorCena());
      } else if (TAGS_PERMITIDAS.indexOf(no.tagName) != -1) {
        var copia = document.createElement(no.tagName);
        copiarPermitidos(no, copia);
        destino.appendChild(copia);
      } else {
        
        copiarPermitidos(no, destino);
      }
    }
  }
}

function carregarTextoNoEditor(html) {
  var modelo = document.createElement("template");
  modelo.innerHTML = html || "";
  editor.innerHTML = "";
  copiarPermitidos(modelo.content, editor);
}

function renumerarCenas() {
  var marcadores = editor.querySelectorAll(".marcador_cena");
  for (var i = 0; i < marcadores.length; i++) {
    marcadores[i].querySelector(".rotulo_marcador_cena").textContent = "Cena " + (i + 1);
  }
  var quantidade = marcadores.length;
  contadorCenas.textContent = quantidade == 1 ? "1 cena" : quantidade + " cenas";
}

function contarPalavras() {
  var copia = editor.cloneNode(true);
  copia.querySelectorAll(".marcador_cena").forEach(function (m) { m.remove(); });
  
  
  copia.querySelectorAll("p, div, br").forEach(function (bloco) { bloco.after(" "); });
  var texto = copia.textContent.trim();
  if (texto == "") return 0;
  return texto.split(/\s+/).length;
}


function atualizarStatusEditor() {
  var palavras = contarPalavras();
  var texto = formatarNumero(palavras) + (palavras == 1 ? " palavra" : " palavras") + " · ";

  if (salvando) {
    texto += "salvando…";
  } else if (alterado) {
    texto += "alterações não salvas";
  } else if (momentoSalvo == null) {
    texto += "ainda não salvo";
  } else {
    texto += textoTempoSalvo(Math.floor((Date.now() - momentoSalvo) / 1000));
  }
  statusEditor.textContent = texto;
}

function aplicarStatus(valor) {
  statusAtual = valor;
  botaoStatus.dataset.status = valor; 
  textoStatus.textContent = nomeDoStatus(valor);
 
  menuStatus.querySelectorAll(".opcao_status_capitulo").forEach(function (opcao) {
    opcao.setAttribute("aria-current", String(opcao.dataset.status == valor));
  });
}

function abrirMenuStatus(abrir) {
  menuStatus.hidden = !abrir;
  botaoStatus.setAttribute("aria-expanded", String(abrir));
}

botaoStatus.addEventListener("click", function () {
  abrirMenuStatus(menuStatus.hidden);
});

menuStatus.querySelectorAll(".opcao_status_capitulo").forEach(function (opcao) {
  opcao.addEventListener("click", function () {
    aplicarStatus(opcao.dataset.status);
    abrirMenuStatus(false);
    marcarAlterado();
  });
});

document.addEventListener("click", function (evento) {
  if (!menuStatus.hidden && !evento.target.closest(".seletor_status_capitulo")) {
    abrirMenuStatus(false);
  }
});
document.addEventListener("keydown", function (evento) {
  if (evento.key == "Escape") abrirMenuStatus(false);
});


document.querySelectorAll(".botao_formatacao_editor").forEach(function (botao) {
  
  botao.addEventListener("mousedown", function (evento) { evento.preventDefault(); });
  botao.addEventListener("click", function () {
    editor.focus();
    document.execCommand(botao.dataset.comando);
    atualizarBotoesFormatacao();
    marcarAlterado();
  });
});

function atualizarBotoesFormatacao() {
  document.querySelectorAll(".botao_formatacao_editor").forEach(function (botao) {
    var ativo = editor.contains(document.getSelection().anchorNode) && document.queryCommandState(botao.dataset.comando);
    botao.setAttribute("aria-pressed", String(ativo));
  });
}
document.addEventListener("selectionchange", atualizarBotoesFormatacao);


function blocoDoCursor() {
  var selecao = document.getSelection();
  if (selecao.rangeCount == 0 || !editor.contains(selecao.anchorNode)) return null;
  var no = selecao.anchorNode;
  while (no && no.parentNode != editor) {
    no = no.parentNode;
  }
  return no;
}


function colocarCursorEm(elemento) {
  var intervalo = document.createRange();
  intervalo.selectNodeContents(elemento);
  intervalo.collapse(true);
  var selecao = document.getSelection();
  selecao.removeAllRanges();
  selecao.addRange(intervalo);
}


function inserirCena() {
  var marcador = criarMarcadorCena();
  var paragrafo = document.createElement("p");
  paragrafo.appendChild(document.createElement("br"));

  var bloco = blocoDoCursor();
  if (bloco) {
    bloco.after(marcador, paragrafo);
  } else {
    editor.append(marcador, paragrafo);
  }

  renumerarCenas();
  editor.focus();
  colocarCursorEm(paragrafo);
  paragrafo.scrollIntoView({ block: "nearest" });
  marcarAlterado();
}

document.getElementById("botao_nova_cena").addEventListener("click", inserirCena);



document.execCommand("defaultParagraphSeparator", false, "p");

editor.addEventListener("input", function () {
  renumerarCenas(); 
  if (statusAtual == "nao_escrito" && contarPalavras() > 0) {
    aplicarStatus("escrevendo");
  }
  marcarAlterado();
});


editor.addEventListener("paste", function (evento) {
  evento.preventDefault();
  var texto = evento.clipboardData.getData("text/plain");
  document.execCommand("insertText", false, texto);
});

inputTitulo.addEventListener("input", marcarAlterado);
inputTitulo.addEventListener("keydown", function (evento) {
  if (evento.key == "Enter") {
    evento.preventDefault();
    editor.focus(); 
  }
});


function marcarAlterado() {
  if (!capitulo) return;
  alterado = true;
  atualizarStatusEditor();
  clearTimeout(temporizadorAutosalvar);
  if (idUsuario != undefined) {
    temporizadorAutosalvar = setTimeout(function () { salvar(false); }, SEGUNDOS_AUTOSALVAR * 1000);
  }
}

function salvar(finalizar) {
  clearTimeout(temporizadorAutosalvar);

  if (idUsuario == undefined) {
    alert("Entre na sua conta para salvar o capítulo.");
    return;
  }
  if (!capitulo) return;
  if (salvando) {
    if (finalizar) finalizarPendente = true;
    return;
  }

  if (finalizar && statusAtual != "publicado") aplicarStatus("concluido");

  salvando = true;
  alterado = false;
  atualizarStatusEditor();

  fetch("/capitulos/salvar/" + idCapitulo, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      idUsuarioServer: idUsuario,
      tituloServer: inputTitulo.value,
      statusServer: statusAtual,
      textoServer: editor.innerHTML,
      palavrasServer: contarPalavras(),
    }),
  })
    .then(function (resposta) {
      salvando = false;
      if (resposta.ok) {
        momentoSalvo = Date.now();
        atualizarStatusEditor();
        var deveFinalizar = finalizar || finalizarPendente;
        finalizarPendente = false;
        if (deveFinalizar) {
          if (finalizar && !alterado) {
            window.location.href = "historia.html?id=" + capitulo.idHistoria;
          } else {
            salvar(true);
          }
        } else if (alterado) {
          marcarAlterado();
        }
      } else {
        finalizarPendente = false;
        alterado = true;
        atualizarStatusEditor();
        resposta.text().then(function (motivo) {
          alert("Não foi possível salvar o capítulo. " + motivo);
        });
      }
    })
    .catch(function (erro) {
      console.log(erro);
      salvando = false;
      finalizarPendente = false;
      alterado = true;
      atualizarStatusEditor();
      alert("Erro ao conectar com o servidor. Seu texto continua aqui; tente salvar de novo.");
    });
}

document.getElementById("botao_salvar_capitulo").addEventListener("click", function () { salvar(false); });
document.getElementById("botao_finalizar_capitulo").addEventListener("click", function () { salvar(true); });


document.addEventListener("keydown", function (evento) {
  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() == "s") {
    evento.preventDefault();
    salvar(false);
  }
});

window.addEventListener("beforeunload", function (evento) {
  if (alterado || salvando) {
    evento.preventDefault();
    evento.returnValue = "";
  }
});

setInterval(atualizarStatusEditor, 30000);


function renderizarCapitulo() {
  var rotuloNumero = "Capítulo " + doisDigitos(capitulo.numero);
  document.title = rotuloNumero + " · " + capitulo.nomeHistoria + " · Plotter";

  
  document.getElementById("link_voltar_historia").href = "historia.html?id=" + capitulo.idHistoria;
  document.getElementById("nome_historia_voltar").textContent = capitulo.nomeHistoria;

  
  document.getElementById("numero_capitulo").textContent = rotuloNumero;
  inputTitulo.value = capitulo.titulo || "";
  inputTitulo.placeholder = rotuloNumero; 

  if (capitulo.plotTwist == 1) {
    document.getElementById("texto_etiqueta_plot_capitulo").textContent = "Plot twist";
    document.getElementById("etiqueta_plot_capitulo").hidden = false;
  }

  aplicarStatus(capitulo.status);
  carregarTextoNoEditor(capitulo.texto);
  renumerarCenas();

  if (capitulo.segundosDesdeSalvo != null) {
    momentoSalvo = Date.now() - capitulo.segundosDesdeSalvo * 1000;
  }
  atualizarStatusEditor();
}

function carregarCapitulo() {
  fetch("/capitulos/buscar/" + idCapitulo + "/" + idUsuario)
    .then(function (resposta) {
      if (!resposta.ok) {
        statusEditor.textContent = "Não foi possível carregar o capítulo.";
        return;
      }
      resposta.json().then(function (resultado) {
        var encontrado = resultado[0];
        if (!encontrado || String(encontrado.idUsuario) != String(idUsuario)) {
          window.location.href = "historias.html";
          return;
        }
        capitulo = encontrado;
        renderizarCapitulo();
      });
    })
    .catch(function (erro) {
      console.log(erro);
      statusEditor.textContent = "Erro ao conectar com o servidor.";
    });
}





preencherMenuUsuario();
if (idUsuario == undefined) {
  window.location.href = "login.html";
} else if (!idCapitulo) {
  window.location.href = idHistoria ? "historia.html?id=" + idHistoria : "historias.html";
} else {
  carregarCapitulo();
}
