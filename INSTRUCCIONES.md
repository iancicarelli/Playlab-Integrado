# Instrucciones

## Probarlo rápido, solo con Docker

Levanta el sitio, la API y la base como en producción:

```bash
cd deploy
cp .env.example .env
```

En `.env`, cambia `SITIO` por `http://localhost:8088` y completa las dos claves con
`openssl rand -base64 32`. Después:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

Abre <http://localhost:8088>. Para detenerlo, el mismo comando con `down` en vez de `up -d --build`:
las cuentas y los puntajes se conservan.

## Desarrollo

Necesitas Node 20.19+ o 22.12+, y Docker.

```bash
# Terminal 1: API en http://localhost:8080
cd backend-playlab
cp .env.example .env     # y completa JWT_PRIVATE_KEY con: openssl rand -base64 32
docker compose up --build

# Terminal 2: sitio en http://localhost:5173
cd Playlab
npm ci
npm run dev
```

Los juegos funcionan sin la API; solo faltan las cuentas y los récords. Si el puerto 3306 está
ocupado, cambia `MYSQL_PORT` en `backend-playlab/.env`. Para usar la API sin Docker y ver sus rutas,
revisa [backend-playlab/README.md](backend-playlab/README.md).

En <http://localhost:5173/controles> hay una página para probar los gestos y la voz por separado.

## Pruebas

```bash
cd Playlab && npm run lint:check && npm test
cd backend-playlab && ./mvnw test     # Java 17 y Docker: levanta su propio MySQL
```

## Si algo no funciona

- **La cámara o el micrófono no se activan:** el navegador solo los permite en `localhost` o con HTTPS.
  Desde un teléfono, la dirección local del computador no sirve.
- **La voz no reconoce palabras en Snake Eater:** depende del navegador. Chrome y Edge funcionan, y
  envían el audio a sus servidores para reconocerlo.
- **Los gestos tardan la primera vez:** se descarga el modelo. Después queda guardado.

Para publicarlo en un servidor, revisa [deploy/DESPLIEGUE.md](deploy/DESPLIEGUE.md).
