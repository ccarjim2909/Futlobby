# Servidor Futlobby (Sprint 1, Issue #3)

Servidor backend de Futlobby con Node.js, Express y Mongoose.

## Requisitos

- Node.js y npm instalados.
- MongoDB en ejecución en `mongodb://127.0.0.1:27017` (base de datos `cata` para desarrollo, `cata_test` para pruebas).
- Un fichero `server/.env` copiado de `server/.env.example` con los valores de tu entorno local.

## Estructura de `server/`

```
server/
├── .env                 # Variables de entorno locales (no se sube al repo)
├── .env.example         # Ejemplo de variables sin valores reales
├── package.json
├── package-lock.json
├── eslint.config.js
├── README.md
├── src/
│   ├── config/index.js      # Lee process.env y expone connectDB()
│   ├── app.js               # App Express sin listen (exportada para pruebas)
│   ├── server.js            # Punto de entrada: conecta a MongoDB y luego escucha
│   ├── controllers/
│   │   └── health.js        # getHealth: ping a MongoDB, responde 200 o 503
│   ├── routes/
│   │   └── health.js        # Router con GET /api/health
│   ├── middlewares/
│   │   ├── notFound.js      # 404 para rutas desconocidas
│   │   └── errorHandler.js  # Manejador central de errores en JSON
│   └── tests/
│       ├── health.test.js   # Prueba 200 con MongoDB activo
│       └── healthDown.test.js # Prueba 503 sin conexión a MongoDB
```

## Variables de entorno

Copia `server/.env.example` a `server/.env` y ajusta los valores:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cata
PORT=3000
```

`node_modules/` y `.env` están ignorados en el `.gitignore` de la raíz.

## Cómo arrancar

Desde `server/`:

```bash
npm ci        # o npm install si no hay package-lock.json
npm run dev   # arranca Express tras conectar a MongoDB
```

El terminal se queda abierto y muestra, por ejemplo:

```
MongoDB connected
API listening on http://localhost:3000
```

Si falta `MONGODB_URI` o no se conecta a MongoDB, el servidor muestra un mensaje claro y termina con código 1.

## Endpoints

### `GET /api/health`

Hace un ping real a MongoDB (`mongoose.connection.db.command({ ping: 1 })`).

- **200** si responde: `{ "status": "ok", "db": "up" }`
- **503** si no responde o no hay conexión: `{ "status": "error", "db": "down" }`

### Ruta desconocida (ej. `GET /api/no-existe`)

Devuelve **404** en JSON:

```json
{ "error": "Route not found" }
```

## Recorrido de una petición `GET /api/health`

```
CLIENTE → GET http://localhost:3000/api/health
  ▼
server.js (ya conectó a MongoDB al arrancar mediante connectDB())
  ▼
app.js → app.use('/api/health', healthRouter)
  ▼
routes/health.js → router.get('/', getHealth)
  ▼
controllers/health.js → mongoose.connection.db.command({ ping: 1 })
  ▼
  ├─ MongoDB responde → res.status(200).json({ status: 'ok', db: 'up' })
  └─ error / sin conexión → res.status(503).json({ status: 'error', db: 'down' })
```

## Recorrido de una ruta desconocida (`GET /api/no-existe`)

```
CLIENTE → GET http://localhost:3000/api/no-existe
  ▼
app.js → no coincide con /api/health
  ▼
middlewares/notFound.js → next(Object.assign(new Error('Route not found'), { status: 404 }))
  ▼
middlewares/errorHandler.js → res.status(404).json({ error: 'Route not found' })
```

## Pruebas con Vitest y Supertest

Desde `server/`, con MongoDB activo:

```bash
npm test
```

Resultado esperado:

```
Test Files  2 passed (2)
     Tests  2 passed (2)
```

- `tests/health.test.js`: conecta a `cata_test`, verifica `200 { status: 'ok', db: 'up' }`.
- `tests/healthDown.test.js`: importa `app` sin abrir conexión, verifica `503 { status: 'error', db: 'down' }`.

## Linter

Desde `server/`:

```bash
npm run lint
```

Resultado esperado: ESLint no muestra ningún problema.

## Comandos por carpeta

| Carpeta | Comando | Qué hace |
|---------|---------|----------|
| `server/` | `npm run dev` | Arranca Express tras conectar a MongoDB |
| `server/` | `npm test` | Ejecuta pruebas de Vitest + Supertest |
| `server/` | `npm run lint` | Ejecuta ESLint |

## Resultado esperado al clonar el repositorio

Una persona que clone `main` en una carpeta nueva, siguiendo solo este README, debe poder:

1. `cd server && npm ci`
2. `cd server && npm run lint` → sin problemas
3. `cd server && npm test` → 2 tests pasados (con MongoDB activo)
4. `cd server && npm run dev` → MongoDB connected + API listening en el puerto 3000
5. `curl -i http://localhost:3000/api/health` → 200 JSON
6. `curl -i http://localhost:3000/api/no-existe` → 404 JSON
