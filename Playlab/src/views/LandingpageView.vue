<template>
  <div id="app">
    <header class="header">
      <router-link :to="{ name: sesion ? 'perfil' : 'Login' }" class="account-link">
        {{ sesion ? `👤 ${sesion.usuario}` : 'Iniciar sesión' }}
      </router-link>

      <h1>🎮 PlayLab</h1>
      <p>Selecciona tu juego favorito</p>
    </header>

    <main class="games-container">
      <div v-for="game in games" :key="game.id" class="game-card">
        <div class="game-icon">{{ game.icono }}</div>
        <h2 class="game-title">{{ game.nombre }}</h2>
        <p class="game-description">{{ game.descripcion }}</p>
        <button @click="accessGame(game)" class="play-button">Jugar Ahora</button>
        <button @click="openRanking(game)" class="ranking-button">Ver Ranking</button>
      </div>
    </main>

    <RankingModal
      v-if="showRanking"
      :title="rankingTitle"
      :entries="currentRanking"
      :estado="rankingEstado"
      @close="closeRanking"
    />

    <footer class="footer">
      <p>© 2025 Playlab - Todos los derechos reservados</p>
    </footer>
  </div>
</template>

<script>
import RankingModal from '@/components/RankingModal.vue'
import { api } from '@/services/api'
import { JUEGOS } from '@/games/catalogo'
import { sesion } from '@/services/sesion'

export default {
  name: 'App',
  components: {
    RankingModal,
  },
  setup: () => ({ sesion }),
  data() {
    return {
      games: JUEGOS,
      showRanking: false,
      rankingTitle: '',
      currentRanking: [],
      rankingEstado: 'cargando',
    }
  },
  methods: {
    accessGame(game) {
      this.$router.push({ name: game.slug })
    },
    async openRanking(game) {
      this.rankingTitle = `${game.nombre} — Puntajes`
      this.currentRanking = []
      this.rankingEstado = 'cargando'
      this.showRanking = true
      const titulo = this.rankingTitle

      let entradas = null
      try {
        const { entries } = await api.ranking(game.id)
        entradas = entries.map(({ username, score }) => ({ name: username, score }))
      } catch (error) {
        console.warn('No se pudo cargar el ranking:', error)
      }
      if (this.rankingTitle !== titulo) return // ya se cerró o se abrió otro
      this.currentRanking = entradas ?? []
      this.rankingEstado = entradas ? 'listo' : 'error'
    },
    closeRanking() {
      this.showRanking = false
      this.currentRanking = []
      this.rankingTitle = ''
    },
  },
}
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Arial', sans-serif;
  display: flex;
  flex-direction: column;
  background-image:
    linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('/images/landing.png');
}

.header {
  text-align: center;
  padding: 3rem 1rem;
  color: white;
}

.account-link {
  position: absolute;
  top: 1.25rem;
  left: 1.25rem;
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, #b45309, #d97706);
  color: white;
  font-weight: 600;
}

.header h1 {
  font-size: 3rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.header p {
  font-size: 1.2rem;
  opacity: 0.9;
}

.games-container {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.game-card {
  background: white;
  border-radius: 15px;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.game-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
}

.game-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.game-title {
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.game-description {
  color: #666;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
}

.play-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  font-size: 1rem;
  font-weight: bold;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.play-button:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.play-button:active {
  transform: scale(0.95);
}

.ranking-button {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  padding: 0.6rem 1.5rem;
  font-size: 0.9rem;
  font-weight: bold;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.ranking-button:hover {
  background: #667eea;
  color: white;
  transform: scale(1.05);
}

.ranking-button:active {
  transform: scale(0.95);
}

.footer {
  background: rgba(0, 0, 0, 0.2);
  color: white;
  text-align: center;
  padding: 1.5rem;
  margin-top: 2rem;
}

@media (max-width: 768px) {
  .header {
    padding-top: 5rem;
  }

  .header h1 {
    font-size: 2rem;
  }

  .games-container {
    grid-template-columns: 1fr;
    padding: 1rem;
  }
}
</style>
