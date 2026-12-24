# Despliegue

Tres contenedores: `web` (nginx: sirve el sitio y reenvía `/api` y `/auth`), `api` y `db`. Ninguno
publica puertos. Un proxy con HTTPS, que no está en este repo, llega a `playlab-web:8080` por la red
`proxy-playlab`. HTTPS es obligatorio: sin él, el navegador no permite la cámara ni el micrófono.

En reposo usan unos 500 MB de memoria, con un tope de 1,1 GB.

## Primera vez

1. Apunta el dominio al servidor.
2. Crea la red `proxy-playlab` y conecta el proxy a ella. Usa una subred privada: la API solo acepta
   la IP del visitante (`X-Forwarded-For`) cuando viene de una. El proxy debe borrar la que envíe el
   visitante; Caddy lo hace por defecto.
3. Clona el repo en el servidor y levanta:

   ```bash
   cd deploy
   cp .env.example .env && chmod 600 .env   # completa los tres valores
   docker compose up -d --build --wait
   ```

4. Cambia la dirección en `playlab.caddy`, cópialo a los sitios del proxy, valida y recarga.
5. Comprueba el sitio, el registro y un puntaje. Con la cámara y el micrófono, desde un computador y
   un teléfono.

## Actualizar

```bash
git pull --ff-only
cd deploy && docker compose up -d --build --wait
```

Flyway aplica las migraciones nuevas al iniciar la API. Respalda antes si las hay.

## Respaldo

```bash
# Guardar
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --no-tablespaces --single-transaction -u playlab playlab' | gzip > playlab-$(date +%F).sql.gz

# Recuperar: reemplaza las tablas actuales
gunzip -c playlab-AAAA-MM-DD.sql.gz | docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u playlab playlab'
```

## Cuidado

- `docker compose down` conserva los datos. Con `-v` **borra las cuentas y los puntajes**.
- Cambiar `MYSQL_PASSWORD` después de la primera vez no cambia la clave de la base ya creada.
- Cambiar `JWT_PRIVATE_KEY` cierra todas las sesiones.
- Los límites de intentos viven en memoria: valen para una sola instancia de la API.
