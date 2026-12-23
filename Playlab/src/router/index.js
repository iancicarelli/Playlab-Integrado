import { createRouter, createWebHistory } from 'vue-router'
import { RUTAS_JUEGOS } from '@/games/catalogo'
import LandingpageView from '@/views/LandingpageView.vue'
import { haySesion } from '@/services/sesion'

// Banco de pruebas para revisar los controles con manos y voz reales
const RUTAS_DE_DESARROLLO = import.meta.env.DEV
  ? [{ path: '/controles', component: () => import('@/views/PruebaControles.vue') }]
  : []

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
      component: () => import('@/views/CuentaView.vue'),
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/CuentaView.vue'),
    },
    {
      path: '/perfil',
      name: 'perfil',
      component: () => import('@/views/PerfilView.vue'),
      beforeEnter: () => haySesion() || { name: 'Login', query: { volver: '/perfil' } },
    },
    ...RUTAS_JUEGOS,
    ...RUTAS_DE_DESARROLLO,
    {
      // Incluye los juegos que no existen
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
