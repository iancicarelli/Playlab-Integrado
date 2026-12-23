import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SESION = 'playlab-sesion'
const enUnaHora = () => new Date(Date.now() + 3_600_000).toISOString()

let servidor // respuestas por ruta: función que recibe los datos y devuelve [estado, contenido]
let peticiones

function almacen(inicial = {}) {
  const datos = { ...inicial }
  return {
    datos,
    getItem: (clave) => datos[clave] ?? null,
    setItem: (clave, valor) => (datos[clave] = valor),
    removeItem: (clave) => delete datos[clave],
  }
}

/** Carga los módulos de nuevo, como al abrir la página. */
async function abrirPagina() {
  vi.resetModules()
  const [cuenta, sesion, marcas, puntajes] = await Promise.all([
    import('./cuenta'),
    import('./sesion'),
    import('@/juego/mejoresMarcas'),
    import('./puntajesPendientes'),
  ])
  return { ...cuenta, ...sesion, ...marcas, ...puntajes }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', almacen())
  vi.stubGlobal('sessionStorage', almacen())
  peticiones = []
  servidor = {
    '/auth/log-in': ({ username }) => [
      200,
      { username, token: `token-${username}`, expiresAt: enUnaHora() },
    ],
    '/api/scores': ({ score }) => [200, { score }],
    '/api/profile': () => [200, { scores: [] }],
  }
  vi.stubGlobal('fetch', async (url, { headers, body }) => {
    const ruta = new URL(url).pathname
    const datos = body && JSON.parse(body)
    peticiones.push({ ruta, datos, token: headers.Authorization })
    if (!servidor[ruta]) throw new TypeError('Failed to fetch')
    const [status, contenido] = servidor[ruta](datos)
    return { ok: status < 400, status, json: async () => contenido }
  })
})
afterEach(() => vi.unstubAllGlobals())

const enviados = () => peticiones.filter(({ ruta }) => ruta === '/api/scores').map((p) => p.datos)

describe('sesión', () => {
  it('se recuerda al volver a abrir la página, hasta que vence', async () => {
    await (await abrirPagina()).entrar('ana', 'clave')
    expect((await abrirPagina()).sesion.value.usuario).toBe('ana')

    const guardada = JSON.parse(localStorage.datos[SESION])
    localStorage.datos[SESION] = JSON.stringify({ ...guardada, expira: '2020-01-01T00:00:00Z' })
    expect((await abrirPagina()).sesion.value).toBeNull()
  })

  it('se cierra si el servidor ya no la acepta', async () => {
    const { entrar, sincronizar, sesion } = await abrirPagina()
    await entrar('ana', 'clave')
    servidor['/api/profile'] = () => [401, { detail: 'Inicia sesión para continuar.' }]
    await sincronizar()
    expect(sesion.value).toBeNull()
    expect(localStorage.datos[SESION]).toBeUndefined()
  })

  it('informa el motivo si no se puede entrar', async () => {
    const { entrar, sesion } = await abrirPagina()
    servidor['/auth/log-in'] = () => [401, { detail: 'Usuario o contraseña incorrectos.' }]
    await expect(entrar('ana', 'mala')).rejects.toMatchObject({
      message: 'Usuario o contraseña incorrectos.',
      estado: 401,
    })
    delete servidor['/auth/log-in']
    await expect(entrar('ana', 'clave')).rejects.toMatchObject({ estado: 0 })
    expect(sesion.value).toBeNull()
  })
})

describe('puntajes', () => {
  it('uno logrado sin cuenta se guarda al entrar: solo el mejor de cada juego', async () => {
    const { enviarPuntaje, entrar, pendientes } = await abrirPagina()
    expect(await enviarPuntaje('dino-rush', 30)).toBe('sin-sesion')
    await enviarPuntaje('dino-rush', 12)
    await enviarPuntaje('ufo-evader', 7)
    expect(enviados()).toEqual([])

    expect(await entrar('ana', 'clave')).toEqual(['dino-rush', 'ufo-evader'])
    expect(enviados()).toEqual([
      { gameId: 1, score: 30 },
      { gameId: 4, score: 7 },
    ])
    expect(peticiones.at(-1).token).toBe('Bearer token-ana')
    expect(pendientes()).toEqual({})
  })

  it('con sesión se envía de inmediato', async () => {
    const { enviarPuntaje, entrar } = await abrirPagina()
    await entrar('ana', 'clave')
    expect(await enviarPuntaje('dino-rush', 30)).toBe('listo')
  })

  it('no se pierde si falla el servidor: va con el siguiente', async () => {
    const { enviarPuntaje, entrar } = await abrirPagina()
    await entrar('ana', 'clave')
    const { '/api/scores': funciona } = servidor
    delete servidor['/api/scores']
    expect(await enviarPuntaje('dino-rush', 30)).toBe('error')

    peticiones = []
    servidor['/api/scores'] = funciona
    expect(await enviarPuntaje('ufo-evader', 7)).toBe('listo')
    expect(enviados()).toHaveLength(2)
  })

  it('no se pierde si la sesión vence justo antes', async () => {
    const { enviarPuntaje, entrar, pendientes } = await abrirPagina()
    await entrar('ana', 'clave')
    servidor['/api/scores'] = () => [401, {}]
    expect(await enviarPuntaje('dino-rush', 30)).toBe('vencida')
    expect(pendientes()).toEqual({ 'dino-rush': 30 })
  })

  it('uno imposible se descarta y no bloquea a los demás', async () => {
    const { enviarPuntaje, entrar, pendientes } = await abrirPagina()
    await enviarPuntaje('dino-rush', 99999)
    await enviarPuntaje('ufo-evader', 7)
    servidor['/api/scores'] = ({ score }) => (score > 5000 ? [400, {}] : [200, { score }])
    expect(await entrar('ana', 'clave')).toEqual(['ufo-evader'])
    expect(await enviarPuntaje('dino-rush', 99999)).toBe('rechazado')
    expect(pendientes()).toEqual({})
  })

  it('los pendientes de una cuenta no pasan a la siguiente', async () => {
    const { enviarPuntaje, entrar, salir } = await abrirPagina()
    await entrar('ana', 'clave')
    delete servidor['/api/scores']
    await enviarPuntaje('dino-rush', 30)
    salir()
    peticiones = []
    await entrar('beto', 'clave')
    expect(enviados()).toEqual([])
  })
})

describe('mejor marca', () => {
  it('con sesión es la de la cuenta, aunque venga de otro equipo', async () => {
    const { entrar, salir, guardarMarca, mejorMarca } = await abrirPagina()
    guardarMarca('dino-rush', 90) // sin cuenta
    servidor['/api/profile'] = () => [200, { scores: [{ gameId: 1, score: 55 }] }]
    await entrar('ana', 'clave')
    expect(mejorMarca('dino-rush')).toBe(55)

    salir()
    expect(mejorMarca('dino-rush')).toBe(90)
  })
})
