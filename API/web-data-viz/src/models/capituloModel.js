var database = require("../database/config");

function listar(idHistoria) {
    var instrucaoSql = `
        SELECT c.idCapitulo, c.numero, c.titulo, c.status, c.palavras,
               CAST(IF(c.texto LIKE '%marcador_cena%',
                  (LENGTH(c.texto) - LENGTH(REPLACE(c.texto, 'class="marcador_cena"', ''))) / LENGTH('class="marcador_cena"'),
                  COUNT(s.idCenaPlan)) AS UNSIGNED) AS qtdCenas
        FROM capitulo c
        LEFT JOIN planejamentoCenas s ON s.fk_idCapPlan = c.fk_capPlan
        WHERE c.fk_historia = ?
        GROUP BY c.idCapitulo
        ORDER BY c.numero;
    `;
    return database.executar(instrucaoSql, [idHistoria]);
}

function criar(idHistoria, numero) {
    var instrucaoSql = `INSERT INTO capitulo (fk_historia, numero) VALUES (?, ?);`;
    return database.executar(instrucaoSql, [idHistoria, numero]);
}

function buscar(idCapitulo) {
    var instrucaoSql = `
        SELECT c.idCapitulo, c.fk_historia AS idHistoria, c.numero, c.titulo, c.status,
               c.texto, c.palavras,
               TIMESTAMPDIFF(SECOND, c.atualizadoEm, NOW()) AS segundosDesdeSalvo,
               h.nome AS nomeHistoria, h.fk_usuario AS idUsuario,
               IFNULL(pc.plotTwist, 0) AS plotTwist
        FROM capitulo c
        JOIN historia h ON h.idHistoria = c.fk_historia
        LEFT JOIN planejamentoCapitulos pc ON pc.idCapPlan = c.fk_capPlan
        WHERE c.idCapitulo = ?;
    `;
    return database.executar(instrucaoSql, [idCapitulo]);
}

function salvar(idCapitulo, idUsuario, titulo, status, texto, palavras) {
    var instrucaoSql = `
        UPDATE capitulo c
        JOIN historia h ON h.idHistoria = c.fk_historia
        SET c.titulo = ?, c.status = ?, c.texto = ?, c.palavras = ?, c.atualizadoEm = NOW()
        WHERE c.idCapitulo = ? AND h.fk_usuario = ?;
    `;
    return database.executar(instrucaoSql, [titulo, status, texto, palavras, idCapitulo, idUsuario]);
}

function registrarEscrita(idUsuario, diferenca) {
    var instrucaoSql = `
        INSERT INTO registroEscrita (fk_usuario, dataEscrita, palavras)
        VALUES (?, CURDATE(), GREATEST(0, ?))
        ON DUPLICATE KEY UPDATE palavras = GREATEST(0, palavras + ?);
    `;
    return database.executar(instrucaoSql, [idUsuario, diferenca, diferenca]);
}

module.exports = {
    listar,
    criar,
    buscar,
    salvar,
    registrarEscrita
};
