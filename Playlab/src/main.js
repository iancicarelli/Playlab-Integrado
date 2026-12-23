import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useAudioStore } from './services/AudioStore'

const app = createApp(App)

const { playMusic } = useAudioStore()

router.afterEach((to, from, failure) => {
  // Una navegación cancelada puede terminar de cargar después de la que la reemplazó
  if (!failure) playMusic(to.meta.musica)
})

app.use(router)

app.mount('#app')
