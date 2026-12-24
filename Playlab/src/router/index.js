import { nextTick } from 'vue'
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
  scrollBehavior: (destino, _, guardada) =>
    destino.hash ? { el: destino.hash } : (guardada ?? { top: 0 }),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingpageView,
    },
    {
      path: '/login',
      name: 'Login',
      meta: { titulo: 'Iniciar sesión' },
      component: () => import('@/views/CuentaView.vue'),
    },
    {
      path: '/register',
      name: 'Register',
      meta: { titulo: 'Crear cuenta' },
      component: () => import('@/views/CuentaView.vue'),
    },
    {
      path: '/perfil',
      name: 'perfil',
      meta: { titulo: 'Tu perfil' },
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

router.afterEach(async (destino, origen, fallo) => {
  if (fallo) return
  const { titulo } = destino.meta
  document.title = titulo ? `${titulo} · Playlab` : 'Playlab: juegos con gestos, voz o teclado'

  // Al cambiar de página, el foco pasa a su título: así el lector de pantalla la anuncia
  if (origen.matched.length === 0 || origen.path === destino.path) return
  await nextTick()
  if (document.activeElement !== document.body) return // la página ya eligió dónde ponerlo
  const encabezado = document.querySelector('main h1')
  encabezado?.setAttribute('tabindex', '-1')
  encabezado?.focus({ preventScroll: true })
})

export default router
