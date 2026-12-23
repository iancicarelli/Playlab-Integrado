-- La intercalación por defecto de MySQL no distingue mayúsculas: «Ana» y «ana» son el mismo usuario.
CREATE TABLE player (
    id            BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(60) NOT NULL,
    created_at    DATETIME(6) NOT NULL
);

-- max_score evita puntajes absurdos. El puntaje se calcula en el navegador: no impide la trampa.
CREATE TABLE game (
    id        BIGINT      NOT NULL PRIMARY KEY,
    name      VARCHAR(80) NOT NULL,
    code      VARCHAR(60) NOT NULL UNIQUE,
    max_score BIGINT      NOT NULL
);

-- Solo la mejor marca de cada jugador en cada juego.
CREATE TABLE score (
    id          BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
    player_id   BIGINT      NOT NULL,
    game_id     BIGINT      NOT NULL,
    best        BIGINT      NOT NULL,
    achieved_at DATETIME(6) NOT NULL,
    UNIQUE (player_id, game_id),
    INDEX ranking (game_id, best DESC, achieved_at),
    FOREIGN KEY (player_id) REFERENCES player (id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES game (id)
);
