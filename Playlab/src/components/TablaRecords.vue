<template>
  <table>
    <caption class="sr-only">
      Mejores puntajes
    </caption>
    <thead class="sr-only">
      <tr>
        <th scope="col">Puesto</th>
        <th scope="col">Nombre</th>
        <th scope="col">Puntaje</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="fila in filas" :key="fila.nombre" :class="{ propia: fila.propia }">
        <td>{{ fila.puesto }}</td>
        <td class="nombre">{{ fila.nombre }}</td>
        <td>{{ marcador(fila.puntaje) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import { marcador } from '@/services/records'

defineProps({
  /** Las de `cargarRecords()` */
  filas: { type: Array, required: true },
})
</script>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
  font: var(--letra, 14px) / 1 var(--font-marcador);
}

td {
  padding: var(--aire, 13px 10px);
}

td:last-child {
  text-align: right;
}

.nombre {
  overflow-wrap: anywhere;
}

tbody tr:nth-child(1) {
  color: var(--color-amarillo);
}

tbody tr:nth-child(2) {
  color: var(--color-ambar);
}

tbody tr:nth-child(3) {
  color: var(--color-naranja);
}

tbody tr.propia {
  background: var(--color-hueso);
  color: var(--color-noche0);
}

@media (max-width: 620px) {
  table {
    font-size: 12px;
  }

  td {
    padding-inline: 6px;
  }
}
</style>
