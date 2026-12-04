const idUsuario = sessionStorage.ID_USUARIO;

const MAXIMO_GENEROS = 5;
const MAXIMO_MOODBOARD = 5;
const TAMANHO_MAXIMO_MB = 8;
const LADO_MAXIMO_PX = 900;
const TIPOS_ACEITOS = ["image/png", "image/jpeg", "image/webp"];

async function buscarJson(endereco) {
  const resposta = await fetch(endereco);
  if (!resposta.ok) throw new Error("Falha ao buscar " + endereco);
  return resposta.json();
}

function preencherMenuUsuario() {
  const nome = sessionStorage.NOME_USUARIO || "Usuário";
  document.getElementById("nome_usuario_menu").textContent = nome;
  document.getElementById("inicial_usuario_menu").textContent = nome.charAt(0).toUpperCase();
}

function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function gerarCorAleatoria() {
  const matiz = Math.floor(Math.random() * 360);
  return "hsl(" + matiz + ", 55%, 45%)";
}

function gerarIniciais(nome) {
  const ignorar = ["a", "o", "as", "os", "de", "da", "do", "das", "dos", "e", "em", "na", "no"];
  const todas = nome.trim().split(/\s+/);
  const uteis = todas.filter((palavra) => !ignorar.includes(palavra.toLowerCase()));
  const base = uteis.length > 0 ? uteis : todas;
  return base.slice(0, 2).map((palavra) => palavra.charAt(0).toUpperCase()).join("");
}

function mostrarMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.dataset.tipo = tipo || "erro";
}

function limparMensagem(elemento) {
  elemento.textContent = "";
  delete elemento.dataset.tipo;
}

const form = document.getElementById("form_historia");
const tituloFormulario = document.getElementById("titulo_formulario_historia");
const inputNome = document.getElementById("ipt_nome_historia");
const botaoSalvar = document.getElementById("botao_salvar_historia");
const divMensagemFormulario = document.getElementById("div_mensagem_formulario_historia");

const imgPreviewCapa = document.getElementById("img_preview_capa_historia");
const botaoRemoverCapa = document.getElementById("botao_remover_capa_historia");
const gradeMoodboard = document.getElementById("grade_moodboard_historia");
const mensagemSemMoodboard = document.getElementById("mensagem_sem_moodboard");

const listaGeneros = document.getElementById("lista_generos_formulario_historia");
const botaoNovoGenero = document.getElementById("botao_novo_genero");
const inputNovoGenero = document.getElementById("ipt_novo_genero");

const blocoPlotSelecionado = document.getElementById("plot_selecionado_historia");
const textoNomePlot = document.getElementById("nome_plot_historia");
const textoResumoPlot = document.getElementById("resumo_plot_historia");
const botaoTrocarPlot = document.getElementById("botao_trocar_plot_historia");
const botaoEscolherPlot = document.getElementById("botao_escolher_plot_historia");
const modalPlots = document.getElementById("modal_plots_historia");
const listaPlotsModal = document.getElementById("lista_plots_modal");
const mensagemSemPlots = document.getElementById("mensagem_sem_plots_modal");
const botaoCancelarPlots = document.getElementById("botao_cancelar_modal_plots");
const botaoConfirmarPlots = document.getElementById("botao_confirmar_modal_plots");

const botaoAdicionarImagem = document.getElementById("botao_adicionar_imagem");
const modalImagens = document.getElementById("modal_imagens_historia");
const botaoFecharModalImagens = document.getElementById("botao_fechar_modal_imagens");
const areaEnvioImagens = document.getElementById("area_envio_imagens");
const inputArquivos = document.getElementById("ipt_arquivos_imagens");
const listaImagensModal = document.getElementById("lista_imagens_modal");
const contadorImagensModal = document.getElementById("contador_imagens_modal");
const contadorBotaoImagens = document.getElementById("contador_botao_imagens");
const divMensagemModalImagens = document.getElementById("div_mensagem_modal_imagens");
const botaoCancelarModalImagens = document.getElementById("botao_cancelar_modal_imagens");
const botaoConfirmarModalImagens = document.getElementById("botao_confirmar_modal_imagens");

const estado = {
  capa: null,
  moodboard: [],
  generosSelecionados: [],
  plotSelecionado: "",
  imagensPendentes: [],
};

let generosDisponiveis = [];
let plotsDisponiveis = [];

const idEdicao = new URLSearchParams(window.location.search).get("id");
let historiaEmEdicao = null;

function renderizarPreviewImagens() {
  if (estado.capa) {
    imgPreviewCapa.src = estado.capa;
    botaoRemoverCapa.hidden = false;
  } else {
    imgPreviewCapa.removeAttribute("src");
    botaoRemoverCapa.hidden = true;
  }

  gradeMoodboard.innerHTML = "";
  estado.moodboard.forEach((imagem, indice) => {
    const item = document.getElementById("template_item_moodboard_formulario").content.cloneNode(true);
    item.querySelector(".img_item_moodboard").src = imagem;
    item.querySelector(".botao_remover_moodboard").addEventListener("click", () => {
      estado.moodboard.splice(indice, 1);
      renderizarPreviewImagens();
    });
    gradeMoodboard.appendChild(item);
  });
  mensagemSemMoodboard.hidden = estado.moodboard.length > 0;
}

botaoRemoverCapa.addEventListener("click", () => {
  estado.capa = null;
  renderizarPreviewImagens();
});

function renderizarGeneros() {
  listaGeneros.innerHTML = "";

  generosDisponiveis.forEach((genero) => {
    const opcao = document.getElementById("template_opcao_genero_historia").content.cloneNode(true);
    const checkbox = opcao.querySelector(".chk_genero_historia");
    opcao.querySelector(".nome_opcao_genero").textContent = genero;
    checkbox.checked = estado.generosSelecionados.includes(genero);

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        if (estado.generosSelecionados.length >= MAXIMO_GENEROS) {
          checkbox.checked = false;
          mostrarMensagem(divMensagemFormulario, "Você pode escolher no máximo " + MAXIMO_GENEROS + " gêneros.");
          return;
        }
        estado.generosSelecionados.push(genero);
      } else {
        estado.generosSelecionados = estado.generosSelecionados.filter((g) => g !== genero);
      }
      limparMensagem(divMensagemFormulario);
    });

    listaGeneros.appendChild(opcao);
  });
}

function adicionarNovoGenero() {
  const nome = inputNovoGenero.value.trim();
  if (!nome) return;

  const existente = generosDisponiveis.find((g) => g.toLowerCase() === nome.toLowerCase());
  const nomeFinal = existente || nome;

  if (!existente) {
    generosDisponiveis.push(nome);
  }

  if (!estado.generosSelecionados.includes(nomeFinal)) {
    if (estado.generosSelecionados.length >= MAXIMO_GENEROS) {
      mostrarMensagem(divMensagemFormulario, "Gênero salvo, mas já são " + MAXIMO_GENEROS + " selecionados. Desmarque um para usar este.");
    } else {
      estado.generosSelecionados.push(nomeFinal);
    }
  }

  inputNovoGenero.value = "";
  renderizarGeneros();
}

botaoNovoGenero.addEventListener("click", () => inputNovoGenero.focus());

inputNovoGenero.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    adicionarNovoGenero();
  }
});

function montarResumoPlot(plot) {
  const partes = [];
  if (plot.estrutura && plot.estrutura !== "livre") partes.push(plot.estrutura + " atos");
  partes.push(plot.totalCapitulos + " capítulos");
  if (plot.totalCenas > 0) partes.push(plot.totalCenas + " cenas");
  return partes.join(" · ");
}

function renderizarPlotSelecionado() {
  const plot = plotsDisponiveis.find((p) => p.idPlot === estado.plotSelecionado);
  if (plot) {
    textoNomePlot.textContent = plot.nome;
    textoResumoPlot.textContent = montarResumoPlot(plot);
    blocoPlotSelecionado.hidden = false;
    botaoEscolherPlot.hidden = true;
  } else {
    estado.plotSelecionado = "";
    blocoPlotSelecionado.hidden = true;
    botaoEscolherPlot.hidden = false;
  }
}

function abrirModalPlots() {
  const plots = plotsDisponiveis.filter((p) => !p.idHistoria || String(p.idHistoria) === idEdicao);

  listaPlotsModal.querySelectorAll("li:not(:first-child)").forEach((li) => li.remove());
  mensagemSemPlots.hidden = plots.length > 0;

  document.getElementById("ipt_plot_nenhum").checked = estado.plotSelecionado === "";

  plots.forEach((plot) => {
    const item = document.getElementById("template_item_plot_modal").content.cloneNode(true);
    const radio = item.querySelector(".rdo_plot_modal");
    radio.value = plot.idPlot;
    radio.checked = estado.plotSelecionado === plot.idPlot;
    item.querySelector(".nome_plot_modal").textContent = plot.nome;
    item.querySelector(".resumo_plot_modal").textContent = montarResumoPlot(plot);
    listaPlotsModal.appendChild(item);
  });

  modalPlots.showModal();
}

botaoEscolherPlot.addEventListener("click", abrirModalPlots);
botaoTrocarPlot.addEventListener("click", abrirModalPlots);
botaoCancelarPlots.addEventListener("click", () => modalPlots.close());

botaoConfirmarPlots.addEventListener("click", () => {
  const marcado = modalPlots.querySelector('input[name="plot"]:checked');
  estado.plotSelecionado = marcado ? marcado.value : "";
  renderizarPlotSelecionado();
  modalPlots.close();
});

function lerImagemReduzida(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Falha ao ler o arquivo."));
    leitor.onload = () => {
      const imagem = new Image();
      imagem.onerror = () => reject(new Error("Arquivo de imagem inválido."));
      imagem.onload = () => {
        const escala = Math.min(1, LADO_MAXIMO_PX / Math.max(imagem.width, imagem.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(imagem.width * escala);
        canvas.height = Math.round(imagem.height * escala);
        canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      imagem.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function formatarTamanho(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
  return Math.round(bytes / 1024) + " KB";
}

function renderizarImagensPendentes() {
  listaImagensModal.innerHTML = "";

  estado.imagensPendentes.forEach((pendente) => {
    const item = document.getElementById("template_item_imagem_modal").content.cloneNode(true);
    item.querySelector(".miniatura_imagem_modal").src = pendente.dataUrl;
    item.querySelector(".nome_arquivo_imagem").textContent = pendente.nome;
    item.querySelector(".tamanho_arquivo_imagem").textContent = formatarTamanho(pendente.tamanho);

    item.querySelectorAll(".botao_destino_imagem").forEach((botao) => {
      botao.setAttribute("aria-pressed", String(botao.dataset.destino === pendente.destino));

      botao.addEventListener("click", () => {
        if (botao.dataset.destino === "capa") {
          estado.imagensPendentes.forEach((outra) => {
            if (outra.destino === "capa") outra.destino = "moodboard";
          });
        }
        pendente.destino = botao.dataset.destino;
        renderizarImagensPendentes();
      });
    });

    listaImagensModal.appendChild(item);
  });

  contadorImagensModal.textContent = estado.imagensPendentes.length;
  contadorBotaoImagens.textContent = estado.imagensPendentes.length;
}

async function processarArquivos(arquivos) {
  limparMensagem(divMensagemModalImagens);

  for (const arquivo of arquivos) {
    if (estado.imagensPendentes.length >= MAXIMO_MOODBOARD + 1) {
      mostrarMensagem(divMensagemModalImagens, "Limite de " + (MAXIMO_MOODBOARD + 1) + " imagens (1 capa + " + MAXIMO_MOODBOARD + " de moodboard).");
      break;
    }
    if (!TIPOS_ACEITOS.includes(arquivo.type)) {
      mostrarMensagem(divMensagemModalImagens, arquivo.name + ": use PNG, JPG ou WebP.");
      continue;
    }
    if (arquivo.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
      mostrarMensagem(divMensagemModalImagens, arquivo.name + " passa de " + TAMANHO_MAXIMO_MB + " MB.");
      continue;
    }
    try {
      const dataUrl = await lerImagemReduzida(arquivo);
      const jaTemCapa = estado.capa || estado.imagensPendentes.some((p) => p.destino === "capa");
      estado.imagensPendentes.push({
        id: gerarId(),
        nome: arquivo.name,
        tamanho: arquivo.size,
        dataUrl: dataUrl,
        destino: jaTemCapa ? "moodboard" : "capa",
      });
    } catch (erro) {
      mostrarMensagem(divMensagemModalImagens, arquivo.name + ": não foi possível ler essa imagem.");
    }
  }
  renderizarImagensPendentes();
}

botaoAdicionarImagem.addEventListener("click", () => {
  estado.imagensPendentes = [];
  limparMensagem(divMensagemModalImagens);
  renderizarImagensPendentes();
  modalImagens.showModal();
});

botaoFecharModalImagens.addEventListener("click", () => modalImagens.close());
botaoCancelarModalImagens.addEventListener("click", () => modalImagens.close());
modalImagens.addEventListener("close", () => {
  estado.imagensPendentes = [];
});

inputArquivos.addEventListener("change", () => {
  processarArquivos(Array.from(inputArquivos.files));
  inputArquivos.value = "";
});

areaEnvioImagens.addEventListener("dragover", (evento) => {
  evento.preventDefault();
  areaEnvioImagens.classList.add("arrastando");
});
areaEnvioImagens.addEventListener("dragleave", () => areaEnvioImagens.classList.remove("arrastando"));
areaEnvioImagens.addEventListener("drop", (evento) => {
  evento.preventDefault();
  areaEnvioImagens.classList.remove("arrastando");
  processarArquivos(Array.from(evento.dataTransfer.files));
});

botaoConfirmarModalImagens.addEventListener("click", () => {
  const novasMoodboard = estado.imagensPendentes.filter((p) => p.destino === "moodboard");
  const novaCapa = estado.imagensPendentes.find((p) => p.destino === "capa");

  if (estado.moodboard.length + novasMoodboard.length > MAXIMO_MOODBOARD) {
    mostrarMensagem(divMensagemModalImagens, "O moodboard aceita no máximo " + MAXIMO_MOODBOARD + " imagens (você já tem " + estado.moodboard.length + ").");
    return;
  }

  if (novaCapa) estado.capa = novaCapa.dataUrl;
  novasMoodboard.forEach((p) => estado.moodboard.push(p.dataUrl));

  renderizarPreviewImagens();
  modalImagens.close();
});

async function carregarHistoriaParaEdicao() {
  const [resultado, generos, moodboard] = await Promise.all([
    buscarJson("/historias/buscar/" + idEdicao),
    buscarJson("/historias/generos/" + idEdicao),
    buscarJson("/historias/moodboard/" + idEdicao),
  ]);

  historiaEmEdicao = resultado[0];
  if (!historiaEmEdicao || String(historiaEmEdicao.idUsuario) !== String(idUsuario)) {
    window.location.href = "historias.html";
    return;
  }

  tituloFormulario.textContent = "Editar história";
  botaoSalvar.textContent = "Salvar alterações";
  inputNome.value = historiaEmEdicao.nome;

  const radio = form.querySelector('input[name="classificacao"][value="' + historiaEmEdicao.classificacao + '"]');
  if (radio) radio.checked = true;

  estado.capa = historiaEmEdicao.capa || null;
  estado.moodboard = moodboard.map((m) => m.imagem);
  estado.generosSelecionados = generos.map((g) => g.nome);
  estado.plotSelecionado = historiaEmEdicao.idPlot || "";
}

async function confirmarTrocaDePlot() {
  const plotAntigo = historiaEmEdicao ? historiaEmEdicao.idPlot || "" : "";
  const plotMudou = estado.plotSelecionado !== plotAntigo;

  if (!historiaEmEdicao || !plotMudou || !estado.plotSelecionado) return true;

  const capitulos = await buscarJson("/capitulos/listar/" + idEdicao);
  const temTrabalho = capitulos.some((c) => c.status !== "nao_escrito" || c.palavras > 0);
  if (!temTrabalho) return true;

  return confirm("Esta história já tem capítulos em andamento. Trocar o plot vai APAGAR todos os capítulos atuais. Continuar?");
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparMensagem(divMensagemFormulario);

  const nome = inputNome.value.trim();
  if (!nome) {
    mostrarMensagem(divMensagemFormulario, "Informe o nome da história.");
    inputNome.focus();
    return;
  }
  const classificacaoMarcada = form.querySelector('input[name="classificacao"]:checked');
  if (!classificacaoMarcada) {
    mostrarMensagem(divMensagemFormulario, "Escolha a classificação indicativa.");
    return;
  }

  botaoSalvar.disabled = true;
  try {
    if (!(await confirmarTrocaDePlot())) return;

    const dados = {
      idUsuarioServer: idUsuario,
      nomeServer: nome,
      classificacaoServer: classificacaoMarcada.value,
      capaServer: estado.capa,
      corServer: gerarCorAleatoria(),
      generosServer: estado.generosSelecionados,
      moodboardServer: estado.moodboard,
      idPlotServer: estado.plotSelecionado,
    };

    const endereco = historiaEmEdicao ? "/historias/atualizar/" + idEdicao : "/historias/cadastrar";
    const resposta = await fetch(endereco, {
      method: historiaEmEdicao ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    if (!resposta.ok) {
      const texto = resposta.status === 413
        ? "As imagens ocupam espaço demais. Tente remover algumas."
        : (await resposta.text()) || "Não foi possível salvar a história.";
      mostrarMensagem(divMensagemFormulario, texto);
      return;
    }

    const salva = await resposta.json();
    window.location.href = "historia.html?id=" + salva.idHistoria;
  } catch (erro) {
    console.log(erro);
    mostrarMensagem(divMensagemFormulario, "Erro ao conectar com o servidor.");
  } finally {
    botaoSalvar.disabled = false;
  }
});

async function iniciar() {
  preencherMenuUsuario();
  try {
    const [generos, plots] = await Promise.all([
      buscarJson("/historias/generos-usuario/" + idUsuario),
      buscarJson("/historias/plots/" + idUsuario),
    ]);
    generosDisponiveis = generos.map((g) => g.nome);
    plotsDisponiveis = plots;

    if (idEdicao) await carregarHistoriaParaEdicao();
  } catch (erro) {
    console.log(erro);
    mostrarMensagem(divMensagemFormulario, "Não foi possível carregar os dados do servidor.");
  }
  renderizarPreviewImagens();
  renderizarGeneros();
  renderizarPlotSelecionado();
}

iniciar();
