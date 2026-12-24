import { sprite } from './pincel'

// Íconos de 12×12 para la interfaz
export const ICONOS = {
  sonido: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(1, 4, 3, 4, 'hueso')
        p.r(4, 3, 1, 6, 'hueso')
        p.r(5, 2, 1, 8, 'hueso')
        p.r(7, 4, 1, 4, 'hueso')
        p.r(9, 2, 1, 8, 'hueso')
      },
      null,
    ),
  pausa: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(2, 2, 3, 8, 'hueso')
        p.r(7, 2, 3, 8, 'hueso')
      },
      null,
    ),
  salir: () =>
    sprite(
      12,
      12,
      (p) => {
        for (let i = 0; i < 8; i++) {
          p.r(2 + i, 2 + i, 2, 1, 'hueso')
          p.r(9 - i, 2 + i, 2, 1, 'hueso')
        }
      },
      null,
    ),
  teclado: () =>
    sprite(
      12,
      12,
      (p) => {
        p.o(0, 2, 12, 8, 'hueso')
        for (let i = 0; i < 4; i++) {
          p.r(2 + i * 2, 4, 1, 1, 'noche0')
          p.r(2 + i * 2, 6, 1, 1, 'noche0')
        }
        p.r(3, 8, 6, 1, 'noche0')
      },
      null,
    ),
  voz: () =>
    sprite(
      12,
      12,
      (p) => {
        p.o(4, 0, 4, 7, 'hueso')
        p.r(2, 5, 1, 2, 'hueso')
        p.r(9, 5, 1, 2, 'hueso')
        p.r(3, 7, 1, 1, 'hueso')
        p.r(8, 7, 1, 1, 'hueso')
        p.r(4, 8, 4, 1, 'hueso')
        p.r(5, 9, 2, 2, 'hueso')
        p.r(3, 11, 6, 1, 'hueso')
      },
      null,
    ),
  silencio: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(1, 4, 3, 4, 'hueso')
        p.r(4, 3, 1, 6, 'hueso')
        p.r(5, 2, 1, 8, 'hueso')
        for (let i = 0; i < 4; i++) {
          p.r(7 + i, 4 + i, 1, 1, 'hueso')
          p.r(10 - i, 4 + i, 1, 1, 'hueso')
        }
      },
      null,
    ),
  jugar: () =>
    sprite(
      12,
      12,
      (p) => {
        for (let i = 0; i < 5; i++) {
          p.r(3, 1 + i, 1 + i * 1.5, 1, 'hueso')
          p.r(3, 10 - i, 1 + i * 1.5, 1, 'hueso')
        }
      },
      null,
    ),
  bajar: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(5, 1, 2, 6, 'hueso')
        for (let i = 0; i < 5; i++) p.r(1 + i, 6 + i, 10 - 2 * i, 1, 'hueso')
      },
      null,
    ),
  ojo: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(3, 2, 6, 1, 'hueso')
        p.r(1, 3, 10, 6, 'hueso')
        p.r(0, 4, 12, 4, 'hueso')
        p.r(3, 9, 6, 1, 'hueso')
        p.r(4, 4, 4, 4, 'azul1')
        p.r(5, 5, 2, 2, 'noche0')
        p.r(5, 4, 1, 1, 'blanco')
      },
      null,
    ),
  corazon: () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(1, 2, 4, 1, 'rojo2')
        p.r(7, 2, 4, 1, 'rojo2')
        p.r(0, 3, 12, 4, 'rojo2')
        for (let i = 0; i < 5; i++) p.r(1 + i, 7 + i, 10 - 2 * i, 1, 'rojo2')
        p.r(2, 3, 2, 2, 'rosa2')
      },
      null,
    ),
  'corazon-vacio': () =>
    sprite(
      12,
      12,
      (p) => {
        p.r(1, 2, 4, 1, 'noche3')
        p.r(7, 2, 4, 1, 'noche3')
        p.r(0, 3, 12, 4, 'noche3')
        for (let i = 0; i < 5; i++) p.r(1 + i, 7 + i, 10 - 2 * i, 1, 'noche3')
        p.r(2, 3, 2, 2, 'lila')
      },
      null,
    ),
  reloj: () =>
    sprite(
      12,
      12,
      (p) => {
        p.o(0, 0, 12, 12, 'hueso', 3)
        p.o(2, 2, 8, 8, 'noche2', 2)
        p.r(5, 3, 1, 4, 'amarillo')
        p.r(5, 6, 3, 1, 'amarillo')
      },
      null,
    ),
}
