var MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
var MESES_LONGOS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

var CORES_PADRAO = ["#8b5cf6", "#22a35a", "#e9a824", "#3b82f6", "#ef4444", "#ec4899"];

var idUsuario = sessionStorage.ID_USUARIO;

var dias = [];

var metaAtual = 0;

var graficoCadencia = null;

var ideias = [
  "Escreva uma cena em que o personagem perde algo importante.",
  "Escreva um diálogo em que ninguém diz o que realmente quer.",
  "Coloque seu protagonista num lugar onde ele nunca esteve.",
  "Escreva uma cena que comece no meio de uma discussão.",
  "Mostre um segredo sendo descoberto por acidente.",
  "Descreva um lugar usando só sons e cheiros.",
  "Escreva a mesma cena do ponto de vista do antagonista.",
  "Faça um personagem mentir para proteger alguém.",
  "Escreva uma despedida que não parece uma despedida.",
  "Termine uma cena com uma pergunta sem resposta.",
  "Escreva um momento de calma logo antes de tudo dar errado.",
  "Dê ao seu personagem uma escolha em que as duas opções custam caro.",
];

var indiceIdeia = 0;

function doisDigitos(numero) {
  if (numero < 10) {
    return "0" + numero;
  } else {
    return "" + numero;
  }
}

function formatarNumero(numero) {
  if (numero < 0) {
    return "-" + formatarNumero(numero * -1);
  }
  var texto = "" + numero;
  var resultado = "";
  var contador = 0;

  for (var i = texto.length - 1; i >= 0; i--) {
    if (contador == 3) {
      resultado = "." + resultado;
      contador = 0;
    }
    resultado = texto[i] + resultado;
    contador++;
  }
  return resultado;
}

function diasNoMes(mes, ano) {
  var quantidades = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (mes == 2 && ((ano % 4 == 0 && ano % 100 != 0) || ano % 400 == 0)) {
    return 29;
  }
  return quantidades[mes - 1];
}

function gerarIniciais(nome) {
  var palavras = nome.split(" ");
  var iniciais = "";
  for (var i = 0; i < palavras.length && iniciais.length < 2; i++) {
    if (palavras[i].length > 2) {
      iniciais = iniciais + palavras[i][0].toUpperCase();
    }
  }
  if (iniciais == "") {
    iniciais = nome[0].toUpperCase();
  }
  return iniciais;
}

function corDaHistoria(historia, posicao) {
  if (historia.cor) {
    return historia.cor;
  }
  return CORES_PADRAO[posicao % CORES_PADRAO.length];
}

function montarDias() {
  var hoje = new Date();

  var posicaoNaSemana = hoje.getDay() - 1;
  if (posicaoNaSemana == -1) {
    posicaoNaSemana = 6;
  }

  var totalDias = 25 * 7 + posicaoNaSemana + 1;

  for (var i = totalDias - 1; i >= 0; i--) {
    var data = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i);
    var dia = data.getDate();
    var mes = data.getMonth() + 1;
    var ano = data.getFullYear();

    dias.push({
      texto: ano + "-" + doisDigitos(mes) + "-" + doisDigitos(dia),
      dia: dia,
      mes: mes,
      ano: ano,
      palavras: 0,
    });
  }
}

function preencherUsuario() {
  var nome = sessionStorage.NOME_USUARIO;
  if (nome == undefined || nome == "") {
    nome = "Usuário";
  }

  var primeiroNome = nome.split(" ")[0];

  nome_usuario_menu.innerHTML = primeiroNome;
  inicial_usuario_menu.innerHTML = nome[0].toUpperCase();
  nome_usuario_dashboard.innerHTML = primeiroNome;
}

function carregarEscrita() {
  fetch("/dashboard/meta/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (resultadoMeta) {
          var meta = 0;
          if (resultadoMeta.length > 0) {
            meta = resultadoMeta[0].metaMensal;
          }
          carregarDiasDeEscrita(meta);
        });
      } else {
        texto_resumo_meta_dashboard.innerHTML = "Não foi possível carregar sua meta.";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      texto_resumo_meta_dashboard.innerHTML = "Erro ao conectar com o servidor.";
    });
}

function carregarDiasDeEscrita(meta) {
  fetch("/dashboard/escrita/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (registros) {
          for (var r = 0; r < registros.length; r++) {
            for (var d = 0; d < dias.length; d++) {
              if (dias[d].texto == registros[r].dia) {
                dias[d].palavras = Number(registros[r].palavras);
              }
            }
          }

          renderizarIndicadores(meta);
          renderizarSequencia();
          renderizarCalendario();
          renderizarGraficoCadencia(meta);
        });
      } else {
        texto_resumo_meta_dashboard.innerHTML = "Não foi possível carregar sua escrita.";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      texto_resumo_meta_dashboard.innerHTML = "Erro ao conectar com o servidor.";
    });
}

function renderizarIndicadores(meta) {
  metaAtual = meta;
  var hoje = dias[dias.length - 1];
  var totalDiasMes = diasNoMes(hoje.mes, hoje.ano);

  var mesPassado = hoje.mes - 1;
  var anoMesPassado = hoje.ano;
  if (mesPassado == 0) {
    mesPassado = 12;
    anoMesPassado = hoje.ano - 1;
  }

  var palavrasMes = 0;
  var palavrasMesPassado = 0;
  var melhorDia = dias[0];

  for (var i = 0; i < dias.length; i++) {
    var d = dias[i];

    if (d.mes == hoje.mes && d.ano == hoje.ano) {
      palavrasMes += d.palavras;
    }
    if (d.mes == mesPassado && d.ano == anoMesPassado && d.dia <= hoje.dia) {
      palavrasMesPassado += d.palavras;
    }
    if (d.palavras > melhorDia.palavras) {
      melhorDia = d;
    }
  }

  valor_palavras_mes.innerHTML = formatarNumero(palavrasMes);

  if (palavrasMesPassado > 0) {
    var diferenca = palavrasMes - palavrasMesPassado;
    var variacao = Math.round((diferenca / palavrasMesPassado) * 1000) / 10;
    var textoVariacao = ("" + variacao).replace(".", ",");

    var sinal = "";
    if (diferenca >= 0) {
      sinal = "+";
    }
    variacao_palavras_mes.innerHTML = sinal + textoVariacao + "%";

    if (diferenca >= 0) {
      variacao_palavras_mes.style.backgroundColor = "#dcf5e5";
      variacao_palavras_mes.style.color = "#1f9d55";
    } else {
      variacao_palavras_mes.style.backgroundColor = "#fde2e2";
      variacao_palavras_mes.style.color = "#d64545";
    }

    comparativo_palavras_mes.innerHTML =
      "vs. mês passado (" + sinal + formatarNumero(diferenca) + ")";
  } else {
    variacao_palavras_mes.innerHTML = "";
    comparativo_palavras_mes.innerHTML = "sem escrita no mês passado";
  }

  if (melhorDia.palavras > 0) {
    valor_melhor_dia.innerHTML = melhorDia.dia + " " + MESES_CURTOS[melhorDia.mes - 1] + ".";
    detalhe_melhor_dia.innerHTML = formatarNumero(melhorDia.palavras) + " palavras nesse dia";
  } else {
    valor_melhor_dia.innerHTML = "—";
    detalhe_melhor_dia.innerHTML = "nenhuma palavra registrada ainda";
  }

  var porcentagemMeta = 0;
  if (meta > 0) {
    porcentagemMeta = Math.round((palavrasMes / meta) * 100);
  }
  var larguraBarra = porcentagemMeta;
  if (larguraBarra > 100) {
    larguraBarra = 100;
  }

  valor_meta_mensal.innerHTML = formatarNumero(meta);
  porcentagem_meta_mensal.innerHTML = porcentagemMeta + "%";
  preenchimento_progresso_meta.style.width = larguraBarra + "%";

  var diasComEscrita = 0;
  for (var e = 0; e < dias.length; e++) {
    if (dias[e].mes == hoje.mes && dias[e].ano == hoje.ano && dias[e].palavras > 0) {
      diasComEscrita++;
    }
  }

  var mediaDiaria = 0;
  if (diasComEscrita > 0) {
    mediaDiaria = Math.round(palavrasMes / diasComEscrita);
  }
  valor_media_diaria.innerHTML = formatarNumero(mediaDiaria);

  if (diasComEscrita == 0) {
    detalhe_media_diaria.innerHTML = "nenhuma entrada neste mês";
  } else if (diasComEscrita == 1) {
    detalhe_media_diaria.innerHTML = "em 1 entrada";
  } else {
    detalhe_media_diaria.innerHTML = "em " + diasComEscrita + " entradas";
  }

  var faltaParaMeta = meta - palavrasMes;

  var nomeMes = MESES_LONGOS[hoje.mes - 1];

  if (meta == 0) {
    texto_resumo_meta_dashboard.innerHTML = "Defina uma meta mensal para acompanhar seu ritmo.";
  } else if (faltaParaMeta <= 0) {
    texto_resumo_meta_dashboard.innerHTML = "Você já bateu a meta de " + nomeMes + ". Parabéns!";
  } else {
    var porcentagemDoMesPassada = (hoje.dia / totalDiasMes) * 100;
    var adiantamento = Math.round(porcentagemMeta - porcentagemDoMesPassada);

    if (adiantamento >= 0) {
      texto_resumo_meta_dashboard.innerHTML =
        "Você está " + adiantamento + "% à frente da meta do mês. Falta pouco para fechar " + nomeMes + ".";
    } else {
      texto_resumo_meta_dashboard.innerHTML =
        "Você está " + (adiantamento * -1) + "% atrás da meta do mês. Ainda dá tempo de fechar " + nomeMes + "!";
    }
  }

  nome_mes_cadencia.innerHTML = nomeMes;
}

function renderizarSequencia() {
  var posicao = dias.length - 1;
  if (dias[posicao].palavras == 0) {
    posicao--;
  }

  var sequencia = 0;
  while (posicao >= 0 && dias[posicao].palavras > 0) {
    sequencia++;
    posicao--;
  }

  if (sequencia == 1) {
    valor_sequencia_dias.innerHTML = "1 dia";
  } else {
    valor_sequencia_dias.innerHTML = sequencia + " dias";
  }
}

function renderizarCalendario() {
  var htmlDias = "";

  for (var i = 0; i < dias.length; i++) {
    var palavras = dias[i].palavras;
    var nivel = 0;

    if (palavras >= 1000) {
      nivel = 4;
    } else if (palavras >= 500) {
      nivel = 3;
    } else if (palavras >= 250) {
      nivel = 2;
    } else if (palavras > 0) {
      nivel = 1;
    }

    htmlDias +=
      "<span class='dia_calendario' data-nivel='" + nivel + "'" +
      " title='" + dias[i].dia + " " + MESES_CURTOS[dias[i].mes - 1] + ": " + formatarNumero(palavras) + " palavras'></span>";
  }
  grade_calendario_escrita.innerHTML = htmlDias;

  var htmlMeses = "";
  for (var semana = 0; semana < 26; semana++) {
    var mesDaSemana = dias[semana * 7].mes;
    var mostrar = false;

    if (semana == 0) {
      mostrar = dias[7].mes == mesDaSemana;
    } else if (mesDaSemana != dias[(semana - 1) * 7].mes) {
      mostrar = true;
    }

    if (mostrar) {
      htmlMeses += "<p>" + MESES_CURTOS[mesDaSemana - 1] + "</p>";
    } else {
      htmlMeses += "<p></p>";
    }
  }
  meses_calendario.innerHTML = htmlMeses;
}

function renderizarGraficoCadencia(meta) {
  var hoje = dias[dias.length - 1];
  var totalDiasMes = diasNoMes(hoje.mes, hoje.ano);
  var mesCurto = MESES_CURTOS[hoje.mes - 1];

  var palavrasPorDia = [];
  for (var p = 0; p < totalDiasMes; p++) {
    palavrasPorDia.push(0);
  }
  for (var i = 0; i < dias.length; i++) {
    if (dias[i].mes == hoje.mes && dias[i].ano == hoje.ano) {
      palavrasPorDia[dias[i].dia - 1] = dias[i].palavras;
    }
  }

  var rotulos = [];
  var escrito = [];
  var linhaMeta = [];
  var tamanhoPontos = [];
  var acumulado = 0;

  for (var dia = 1; dia <= totalDiasMes; dia++) {
    rotulos.push(dia + " " + mesCurto);
    linhaMeta.push(Math.round((meta / totalDiasMes) * dia));

    if (dia <= hoje.dia) {
      acumulado += palavrasPorDia[dia - 1];
      escrito.push(acumulado);
    } else {
      escrito.push(null);
    }

    if (dia == hoje.dia) {
      tamanhoPontos.push(5);
    } else {
      tamanhoPontos.push(0);
    }
  }

  if (graficoCadencia != null) {
    graficoCadencia.destroy();
  }

  graficoCadencia = new Chart(grafico_cadencia_mes, {
    type: "line",
    data: {
      labels: rotulos,
      datasets: [
        {
          label: "Escrito",
          data: escrito,
          borderColor: "#22a35a",
          backgroundColor: "rgba(34, 163, 90, 0.12)",
          fill: true,
          pointRadius: tamanhoPontos,
          pointBackgroundColor: "#22a35a",
          tension: 0.3,
        },
        {
          label: "Meta do mês",
          data: linhaMeta,
          borderColor: "#4a4559",
          borderDash: [5, 5],
          borderWidth: 1.5,
          pointRadius: 0,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 5, color: "#5b5670", font: { size: 10 } },
        },
        y: {
          beginAtZero: true,
          ticks: {
            maxTicksLimit: 5,
            color: "#5b5670",
            font: { size: 10 },
            callback: function (valor) {
              return valor / 1000 + "k";
            },
          },
        },
      },
    },
  });
}

function carregarUltimoCapitulo() {
  fetch("/dashboard/ultimo-capitulo/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (resultado) {
          renderizarUltimoCapitulo(resultado);
        });
      } else {
        titulo_continuar_escrita.innerHTML = "Não foi possível carregar.";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      titulo_continuar_escrita.innerHTML = "Erro ao conectar com o servidor.";
    });
}

function renderizarUltimoCapitulo(resultado) {
  if (resultado.length == 0) {
    titulo_continuar_escrita.innerHTML = "Nenhum capítulo ainda";
    detalhe_continuar_escrita.innerHTML = "Crie uma história para começar a escrever.";
    botao_abrir_capitulo.innerHTML = "";
    return;
  }

  var capitulo = resultado[0];
  var numero = doisDigitos(capitulo.numero);

  if (capitulo.capa) {
    capa_continuar_escrita.innerHTML = "<img src='" + capitulo.capa + "' alt='Capa da história'>";
  } else {
    var cor = "#8b5cf6";
    if (capitulo.cor) {
      cor = capitulo.cor;
    }
    capa_continuar_escrita.innerHTML =
      "<div class='capa_sem_imagem_continuar' style='--cor-historia: " + cor + "'>" +
      gerarIniciais(capitulo.nomeHistoria) +
      "</div>";
  }

  titulo_continuar_escrita.innerHTML = capitulo.nomeHistoria;
  detalhe_continuar_escrita.innerHTML =
    "Capítulo " + numero + " · " + formatarNumero(capitulo.palavras) + " palavras";

  botao_abrir_capitulo.innerHTML = "Abrir capítulo " + numero;
  botao_abrir_capitulo.href =
    "capitulo.html?historia=" + capitulo.idHistoria + "&capitulo=" + capitulo.idCapitulo;
}

function carregarHistorias() {
  fetch("/dashboard/historias/" + idUsuario)
    .then(function (resposta) {
      if (resposta.ok) {
        resposta.json().then(function (historias) {
          renderizarProgressoHistorias(historias);
          renderizarProjetosAtivos(historias);
        });
      } else {
        valor_projetos_ativos.innerHTML = "—";
      }
    })
    .catch(function (erro) {
      console.log(erro);
      valor_projetos_ativos.innerHTML = "—";
    });
}

function renderizarProgressoHistorias(historias) {
  if (historias.length == 0) {
    lista_progresso_historias.innerHTML = "<li class='item_projeto_ativo'>Nenhuma história ainda.</li>";
    return;
  }

  var html = "";

  for (var i = 0; i < historias.length && i < 4; i++) {
    var historia = historias[i];
    var cor = corDaHistoria(historia, i);

    var porcentagem = 0;
    if (historia.totalCapitulos > 0) {
      porcentagem = Math.round((historia.capitulosFeitos / historia.totalCapitulos) * 100);
    }

    html +=
      "<li class='item_progresso_historia' style='--cor-historia: " + cor + "'>" +
      "<div class='cabecalho_item_progresso_historia'>" +
      "<div class='nome_item_progresso_historia'>" +
      "<span class='bolinha_historia'></span>" +
      "<p>" + historia.nome + "</p>" +
      "</div>" +
      "<p>" + historia.capitulosFeitos + " / " + historia.totalCapitulos + " capítulos</p>" +
      "</div>" +
      "<div class='barra_progresso_historia'>" +
      "<div class='preenchimento_progresso_historia' style='--progresso: " + porcentagem + "%'></div>" +
      "</div>" +
      "</li>";
  }

  lista_progresso_historias.innerHTML = html;
}

function renderizarProjetosAtivos(historias) {
  if (historias.length == 1) {
    valor_projetos_ativos.innerHTML = "1 história";
  } else {
    valor_projetos_ativos.innerHTML = historias.length + " histórias";
  }

  var html = "";
  for (var i = 0; i < historias.length; i++) {
    html +=
      "<li class='item_projeto_ativo' style='--cor-historia: " + corDaHistoria(historias[i], i) + "'>" +
      "<span class='bolinha_historia'></span>" +
      "<p>" + historias[i].nome + "</p>" +
      "</li>";
  }
  lista_projetos_ativos.innerHTML = html;
}

function carregarIdeias() {
  var hoje = dias[dias.length - 1];
  indiceIdeia = hoje.dia % ideias.length;
  texto_ideia_do_dia.innerHTML = ideias[indiceIdeia];
}

function mostrarProximaIdeia() {
  indiceIdeia++;
  if (indiceIdeia >= ideias.length) {
    indiceIdeia = 0;
  }
  texto_ideia_do_dia.innerHTML = ideias[indiceIdeia];
}

function abrirModalMeta() {
  ipt_meta_mensal.value = metaAtual;
  mensagem_modal_meta.innerHTML = "";
  modal_meta_mensal.showModal();
  ipt_meta_mensal.select();
}

function salvarMeta(evento) {
  evento.preventDefault();

  var novaMeta = Number(ipt_meta_mensal.value);
  if (!(novaMeta >= 1 && novaMeta <= 1000000) || novaMeta != Math.round(novaMeta)) {
    mensagem_modal_meta.innerHTML = "Digite um número inteiro entre 1 e 1.000.000.";
    return;
  }
  if (idUsuario == undefined) {
    mensagem_modal_meta.innerHTML = "Entre na sua conta para salvar a meta.";
    return;
  }

  botao_salvar_modal_meta.disabled = true;

  fetch("/dashboard/meta/" + idUsuario, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ metaServer: novaMeta }),
  })
    .then(function (resposta) {
      botao_salvar_modal_meta.disabled = false;
      if (resposta.ok) {
        modal_meta_mensal.close();
        renderizarIndicadores(novaMeta);
        renderizarGraficoCadencia(novaMeta);
      } else {
        resposta.text().then(function (motivo) {
          mensagem_modal_meta.innerHTML = motivo || "Não foi possível salvar a meta.";
        });
      }
    })
    .catch(function (erro) {
      console.log(erro);
      botao_salvar_modal_meta.disabled = false;
      mensagem_modal_meta.innerHTML = "Erro ao conectar com o servidor.";
    });
}

card_meta_mensal.addEventListener("click", abrirModalMeta);
card_meta_mensal.addEventListener("keydown", function (evento) {
  if (evento.key == "Enter" || evento.key == " ") {
    evento.preventDefault();
    abrirModalMeta();
  }
});
form_modal_meta.addEventListener("submit", salvarMeta);
botao_cancelar_modal_meta.addEventListener("click", function () {
  modal_meta_mensal.close();
});
modal_meta_mensal.addEventListener("click", function (evento) {
  if (evento.target == modal_meta_mensal) {
    modal_meta_mensal.close();
  }
});

montarDias();
preencherUsuario();
carregarEscrita();
carregarUltimoCapitulo();
carregarHistorias();
carregarIdeias();
