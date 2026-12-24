<template>
  <main>
    <div class="sala" :style="{ backgroundImage: fondoMuro() }">
      <BarraSitio />
      <div class="lema">
        <GuanteSaludo :escala="6" class="guante" />
        <div>
          <h1>Levanta la mano para jugar</h1>
          <p>
            Cuatro juegos de arcade que controlas con gestos, con la voz o con el teclado. Juegas al
            instante, sin crear una cuenta.
          </p>
        </div>
      </div>
      <div class="piso" :style="{ backgroundImage: fondoAlfombra() }"></div>
      <ul class="fila" aria-label="Juegos">
        <li v-for="{ slug, nombre, descripcion } in JUEGOS" :key="slug">
          <router-link :to="{ name: slug }" class="maquina">
            <MaquinaArcade :slug="slug" />
            <span class="sr-only">{{ nombre }}.</span>
            <span class="descripcion">{{ descripcion }}</span>
          </router-link>
        </li>
      </ul>
    </div>

    <section class="banda bg-noche2" aria-label="Cómo funciona">
      <ol class="pasos">
        <li v-for="{ guante, titulo, texto } in PASOS" :key="titulo">
          <DibujoPixel :nombre="guante" :escala="3" />
          <p>
            <strong>{{ titulo }}</strong
            ><br />{{ texto }}
          </p>
        </li>
      </ol>
    </section>

    <div class="banda">
      <SeccionRecords class="centro" />
    </div>
  </main>
  <footer class="pie">© 2025 Playlab</footer>
</template>

<script setup>
import { fondoAlfombra, fondoMuro } from '@/arte/sala'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import GuanteSaludo from '@/components/arte/GuanteSaludo.vue'
import MaquinaArcade from '@/components/arte/MaquinaArcade.vue'
import BarraSitio from '@/components/BarraSitio.vue'
import SeccionRecords from '@/components/SeccionRecords.vue'
import { JUEGOS } from '@/games/catalogo'

const PASOS = [
  {
    guante: 'indice',
    titulo: 'Elige una máquina',
    texto: 'Y cómo quieres jugar: gestos, voz o teclado.',
  },
  {
    guante: 'palma',
    titulo: 'Levanta la palma',
    texto: 'La partida empieza cuando la cámara ve tu mano.',
  },
  {
    guante: 'victoria',
    titulo: 'Bate la marca',
    texto: 'Con una cuenta, tu mejor puntaje entra a los récords.',
  },
]
</script>

<style scoped>
.sala {
  position: relative;
}

.lema {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(18px, 4vw, 52px);
  width: min(1080px, 100%);
  margin: auto;
  padding: 20px max(4vw, 16px) 44px;
}

h1 {
  font-size: clamp(38px, 6.4vw, 76px);
  line-height: 0.95;
  text-shadow: 0 5px 0 var(--color-rojo1);
}

.lema p {
  max-width: 46ch;
  margin-top: 20px;
  font-size: 19px;
}

.piso {
  position: absolute;
  inset: auto 0 0;
  height: 210px;
  border-top: 9px solid var(--color-noche3);
  box-shadow: inset 0 9px var(--color-noche0);
}

.fila {
  position: relative;
  display: flex;
  justify-content: safe center;
  gap: 18px;
  overflow-x: auto;
  padding: 6px max(4vw, 16px) 40px;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.fila li {
  flex: none;
  width: 276px;
  scroll-snap-align: center;
}

.maquina {
  position: relative;
  display: block;
  text-align: center;
}

/* Sombra en el piso */
.maquina::before {
  content: '';
  position: absolute;
  top: 399px;
  right: -12px;
  left: 12px;
  height: 27px;
  background: var(--color-noche0);
}

.maquina canvas {
  position: relative;
}

.descripcion {
  position: relative;
  display: block;
  margin-top: 18px;
  padding: 12px 10px;
  background: var(--color-noche0);
  font-size: 16px;
}

.maquina:focus-visible {
  outline-offset: -3px;
}

@media (prefers-reduced-motion: no-preference) {
  .maquina:hover canvas {
    transform: translateY(-6px);
  }
}

.banda {
  padding: clamp(40px, 6vw, 76px) max(4vw, 16px);
}

.pasos,
.centro {
  width: min(1180px, 100%);
  margin-inline: auto;
}

.pasos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
}

.pasos li {
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 16px;
}

.pie {
  padding: 0 16px 24px;
  color: var(--color-lavanda);
  font-size: 15px;
  text-align: center;
}

@media (max-width: 900px) {
  .pasos {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* En el teléfono, la primera pantalla es la sala: las máquinas se deslizan de lado */
@media (max-width: 620px) {
  .sala {
    display: flex;
    flex-direction: column;
    min-height: 100svh;
  }

  .lema {
    display: block;
    margin: 0;
    padding: 4px 16px 18px;
  }

  .guante,
  .lema p {
    display: none;
  }

  .fila {
    justify-content: start;
    gap: 14px;
    margin-top: auto;
    padding: 6px 54px 24px;
  }
}
</style>
