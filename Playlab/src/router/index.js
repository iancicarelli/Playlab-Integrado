import { createRouter, createWebHistory } from 'vue-router'
import { RUTAS_JUEGOS } from '@/games/catalogo'
import LandingpageView from '@/views/LandingpageView.vue'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingpageView,
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterView,
    },
    ...RUTAS_JUEGOS,
    {
      // Incluye los juegos que no existen
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
