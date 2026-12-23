-- Los ids y códigos deben coincidir con Playlab/src/games/catalogo.js; una prueba del front lo revisa.
-- Topes: más de una hora sin perder en Dino y UFO, 100 rondas en Simon y un tablero lleno en Snake.
INSERT INTO game (id, name, code, max_score) VALUES
    (1, 'Dino Rush', 'dino-rush', 5000),
    (2, 'Snake Eater', 'snake-eater', 200000),
    (3, 'Simon Gesture', 'simon-gesture', 100),
    (4, 'UFO Evader', 'ufo-evader', 5000);
