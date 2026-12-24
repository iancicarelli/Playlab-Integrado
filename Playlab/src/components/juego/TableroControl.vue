<!-- Tablero de la máquina: muestra la cámara, el volumen, la palabra o los botones -->
<template>
  <div class="tablero">
    <VistaCamara
      v-if="tipo === 'gesture' && listo"
      :control="control"
      :etiquetas="opciones.etiquetas"
      :resumen="opciones.resumen"
    />
    <BotonesControl v-else-if="opciones.botones" :control="control" :botones="opciones.botones" />
    <template v-else>
      <DibujoPixel
        :nombre="dibujo"
        :escala="3"
        class="dibujo"
        :class="{ 'con-teclado': opciones.toque }"
      />
      <div class="textos">
        <MedidorVolumen v-if="control.alMedir" :control="control" />
        <p v-else-if="tipo === 'voice' && listo" class="orden">
          {{ ultimaOrden ? `«${ultimaOrden}»` : 'Te escucho…' }}
        </p>
        <p :class="{ 'con-teclado': opciones.toque }">{{ opciones.resumen }}</p>
        <!-- Solo indica dónde tocar: el toque vale en toda la página -->
        <p v-if="opciones.toque" class="toque">
          <DibujoPixel nombre="indice" :escala="2" />
          {{ opciones.toque }}
        </p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import DibujoPixel from '@/components/arte/DibujoPixel.vue'
import MedidorVolumen from '@/components/MedidorVolumen.vue'
import VistaCamara from '@/components/VistaCamara.vue'
import { TIPOS_DE_CONTROL } from '@/controles/tipos'
import BotonesControl from './BotonesControl.vue'

const props = defineProps({
  control: { type: Object, required: true },
  tipo: { type: String, required: true },
  /** `definicion.controles[tipo]` */
  opciones: { type: Object, required: true },
  /** Si el control ya funciona: con permiso y calibrado */
  listo: { type: Boolean, required: true },
  ultimaOrden: { type: String, default: null },
})

const dibujo = computed(() => TIPOS_DE_CONTROL[props.tipo].dibujo)
</script>

<style scoped>
.tablero {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  color: var(--color-noche0);
  font-weight: 700;
}

/* El amarillo no se distingue sobre las máquinas claras */
.tablero :focus-visible {
  outline-color: var(--color-noche0);
}

/* Los íconos son claros: necesitan un fondo oscuro */
.dibujo {
  box-sizing: content-box;
  padding: 12px;
  border: 3px solid var(--color-noche0);
  background: var(--color-noche2);
}

.textos {
  display: grid;
  flex: 1;
  gap: 6px;
}

.orden {
  font: 700 24px/1 var(--font-titulo);
}

.toque {
  display: none;
}

@media (hover: none) and (pointer: coarse) {
  .con-teclado {
    display: none;
  }

  .toque {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    min-height: 72px;
    padding: 10px 16px;
    border: 3px solid var(--color-noche0);
    background: var(--color-noche3);
    box-shadow:
      inset 0 -6px var(--color-noche2),
      inset 0 3px var(--color-lila);
    color: var(--color-hueso);
    font: 700 24px/1.1 var(--font-titulo);
    text-align: center;
  }
}
</style>
