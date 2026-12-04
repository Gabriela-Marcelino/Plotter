var database = require("../database/config");

function listar(idUsuario) {
    var instrucaoSql = `
        SELECT h.idHistoria, h.nome, h.classificacao, h.capa, h.cor, h.concluida,
               GROUP_CONCAT(g.nome ORDER BY g.nome SEPARATOR '|') AS generos
        FROM historia h
        LEFT JOIN historiaGenero hg ON hg.fk_historia = h.idHistoria
        LEFT JOIN genero g ON g.idGenero = hg.fk_genero
        WHERE h.fk_usuario = ?
        GROUP BY h.idHistoria
        ORDER BY h.criadoEm;
    `;
    return database.executar(instrucaoSql, [idUsuario]);
}

function buscar(idHistoria) {
    var instrucaoSql = `
        SELECT h.idHistoria, h.fk_usuario AS idUsuario, h.nome, h.classificacao, h.capa, h.cor,
               p.idPlot,
               IF(p.idPlot IS NULL, 0, 1) AS temPlot,
               NULL AS nomeMundo
        FROM historia h
        LEFT JOIN plots p ON p.fk_historia = h.idHistoria
        WHERE h.idHistoria = ?
        LIMIT 1;
    `;
    return database.executar(instrucaoSql, [idHistoria]);
}

function listarGeneros(idHistoria) {
    var instrucaoSql = `
        SELECT g.nome
        FROM historiaGenero hg
        JOIN genero g ON g.idGenero = hg.fk_genero
        WHERE hg.fk_historia = ?
        ORDER BY g.nome;
    `;
    return database.executar(instrucaoSql, [idHistoria]);
}

function listarGenerosDoUsuario(idUsuario) {
    var instrucaoSql = `SELECT nome FROM genero WHERE fk_usuario = ? ORDER BY nome;`;
    return database.executar(instrucaoSql, [idUsuario]);
}

function listarMoodboard(idHistoria) {
    var instrucaoSql = `SELECT imagem FROM historiaImagem WHERE fk_historia = ? ORDER BY ordem;`;
    return database.executar(instrucaoSql, [idHistoria]);
}

function listarPlotsDoUsuario(idUsuario) {
    var instrucaoSql = `
        SELECT p.idPlot, p.nome, p.estrutura, p.fk_historia AS idHistoria,
               COUNT(DISTINCT c.idCapPlan) AS totalCapitulos,
               COUNT(s.idCenaPlan) AS totalCenas
        FROM plots p
        LEFT JOIN planejamentoCapitulos c ON c.fk_plot = p.idPlot
        LEFT JOIN planejamentoCenas s ON s.fk_idCapPlan = c.idCapPlan
        WHERE p.fk_usuario = ?
        GROUP BY p.idPlot
        ORDER BY p.nome;
    `;
    return database.executar(instrucaoSql, [idUsuario]);
}

function cadastrar(idUsuario, nome, classificacao, capa, cor) {
    var instrucaoSql = `
        INSERT INTO historia (fk_usuario, nome, classificacao, capa, cor) VALUES (?, ?, ?, ?, ?);
    `;
    return database.executar(instrucaoSql, [idUsuario, nome, classificacao, capa, cor]);
}

function atualizar(idHistoria, idUsuario, nome, classificacao, capa) {
    var instrucaoSql = `
        UPDATE historia SET nome = ?, classificacao = ?, capa = ?
        WHERE idHistoria = ? AND fk_usuario = ?;
    `;
    return database.executar(instrucaoSql, [nome, classificacao, capa, idHistoria, idUsuario]);
}

function excluir(idHistoria, idUsuario) {
    var instrucaoSql = `DELETE FROM historia WHERE idHistoria = ? AND fk_usuario = ?;`;
    return database.executar(instrucaoSql, [idHistoria, idUsuario]);
}

async function salvarGeneros(idHistoria, idUsuario, generos) {
    await database.executar(`DELETE FROM historiaGenero WHERE fk_historia = ?;`, [idHistoria]);

    for (var i = 0; i < generos.length; i++) {
        await database.executar(
            `INSERT IGNORE INTO genero (fk_usuario, nome) VALUES (?, ?);`,
            [idUsuario, generos[i]]
        );
        await database.executar(
            `INSERT IGNORE INTO historiaGenero (fk_historia, fk_genero)
             SELECT ?, idGenero FROM genero WHERE fk_usuario = ? AND nome = ?;`,
            [idHistoria, idUsuario, generos[i]]
        );
    }
}

async function salvarMoodboard(idHistoria, imagens) {
    await database.executar(`DELETE FROM historiaImagem WHERE fk_historia = ?;`, [idHistoria]);

    for (var i = 0; i < imagens.length; i++) {
        await database.executar(
            `INSERT INTO historiaImagem (fk_historia, ordem, imagem) VALUES (?, ?, ?);`,
            [idHistoria, i + 1, imagens[i]]
        );
    }
}

async function salvarPlot(idHistoria, idUsuario, idPlot) {
    var atual = await database.executar(`SELECT idPlot FROM plots WHERE fk_historia = ?;`, [idHistoria]);
    var idPlotAtual = atual.length > 0 ? atual[0].idPlot : "";

    if (idPlotAtual == idPlot) {
        return;
    }

    await database.executar(`UPDATE plots SET fk_historia = NULL WHERE fk_historia = ?;`, [idHistoria]);

    if (idPlot) {
        await database.executar(
            `UPDATE plots SET fk_historia = ? WHERE idPlot = ? AND fk_usuario = ?;`,
            [idHistoria, idPlot, idUsuario]
        );

        await database.executar(`DELETE FROM capitulo WHERE fk_historia = ?;`, [idHistoria]);
        await database.executar(
            `INSERT INTO capitulo (fk_historia, numero, titulo, sinopse, fk_capPlan)
             SELECT ?, numeroCap, titulo, sinopse, idCapPlan
             FROM planejamentoCapitulos WHERE fk_plot = ?
             ORDER BY numeroCap;`,
            [idHistoria, idPlot]
        );
    }
}

module.exports = {
    listar,
    buscar,
    listarGeneros,
    listarGenerosDoUsuario,
    listarMoodboard,
    listarPlotsDoUsuario,
    cadastrar,
    atualizar,
    excluir,
    salvarGeneros,
    salvarMoodboard,
    salvarPlot
};
