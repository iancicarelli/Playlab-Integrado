# backend-playlab

API de Playlab: cuentas, puntajes y ranking. Spring Boot 4.2, Java 17 y MySQL 8.4.

## Configuración

Copia `.env.example` a `.env` y completa `JWT_PRIVATE_KEY`:

```bash
cp .env.example .env
openssl rand -base64 32   # pega el resultado en JWT_PRIVATE_KEY
```

Si la clave falta o es débil, la API no arranca y explica el motivo.

## Ejecutar

```bash
# Todo en Docker: API en http://localhost:8080
docker compose up --build

# O solo la base en Docker y la API con Java 17
docker compose up -d db
./mvnw spring-boot:run
```

Si el puerto 3306 está ocupado, cambia `MYSQL_PORT` en `.env`.

Los datos se guardan en el volumen `mysql_data` y sobreviven a los reinicios. `docker compose down -v`
los borra.

> **Si usaste una versión anterior**, el volumen puede tener tablas del esquema antiguo y la API avisará
> que el esquema no está vacío. Si esos datos no te importan, bórralos con el comando anterior.

## Base de datos

Flyway aplica en orden los archivos de `src/main/resources/db/migration`. No edites uno ya publicado:
agrega el siguiente (`V3__...sql`). Hibernate solo comprueba que las tablas coincidan con las entidades.

## Pruebas

```bash
./mvnw test   # necesita Docker: levanta su propio MySQL y lo quita al terminar
```

## API

| Método | Ruta | Sesión | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/sign-up` | no | Crea la cuenta: `{ username, password }`. |
| `POST` | `/auth/log-in` | no | Inicia sesión con los mismos datos. |
| `GET` | `/api/scores/leaderboard?gameId=1&limit=15` | no | Mejor marca de cada jugador (`limit` hasta 50). |
| `POST` | `/api/scores` | sí | Envía un puntaje: `{ gameId, score }`. Devuelve la mejor marca. |
| `GET` | `/api/profile` | sí | Nombre y mejores marcas propias. |

- Registro e inicio de sesión devuelven `{ username, token, expiresAt }`. El token dura 7 días y viaja
  en `Authorization: Bearer <token>`.
- El usuario lleva de 3 a 20 letras sin tilde, números, `-` o `_`, y no distingue mayúsculas. La
  contraseña, de 8 a 72 caracteres.
- Los errores siguen la RFC 9457: `{ status, detail }`, más `errors` por campo cuando falla una
  validación.
- Límites por IP: 20 inicios de sesión cada 15 minutos, 10 registros por hora y 60 puntajes cada 5
  minutos. Al superarlos responde 429 con `Retry-After`.
- Cada juego tiene un puntaje máximo. El puntaje se calcula en el navegador, así que el tope evita lo
  absurdo, no la trampa.
