# Informe del servidor — Futlobby (Sprint 1, Issue #3)

Documento vivo que registra los trozos implementados, la función de cada archivo y el recorrido de las peticiones por la aplicación y la base de datos. Sirve de apoyo para el review del equipo.

---

## TROZO 1 — Proyecto y herramientas

### Archivos creados

| Archivo | Función |
|---|---|
| `server/package.json` | Manifiesto del proyecto npm. Define `"type": "module"` (ES modules), scripts `dev`, `lint` y `test`, y las dependencias `express`, `mongoose` (producción) y `vitest`, `supertest`, `eslint` (desarrollo). |
| `server/package-lock.json` | Bloquea las versiones exactas de las dependencias instaladas. Generado por `npm install`. |
| `server/eslint.config.js` | Configuración de ESLint en formato Flat Config: JavaScript, detección de problemas, módulos ES, entorno Node, sin framework ni TypeScript. |
| `server/.env.example` | Ejemplo de variables de entorno sin valores reales: `MONGODB_URI` y `PORT`. Se debe copiar a `.env` para configurar el entorno local. |
| `server/.env` | Copia local de `.env.example` con los valores de tu ordenador. Ignorado por git (no se sube al repositorio). |
| `DECISIONES.md` (raíz) | Registro de decisiones técnicas aprobadas para el servidor: stack, ES modules, conexión compartida de Mongoose, puertos, etc. |

### Archivo editado

| Archivo | Cambio |
|---|---|
| `.gitignore` (raíz) | Se añadió `.env` junto al ya existente `node_modules/`. |

### Estado del recorrido de peticiones

Aún **no hay servidor montado**. No hay proceso escuchando en el puerto 3000. Una petición a `http://localhost:3000/api/health` fallaría con "conexión rechazada".

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `npm test` (desde `server/`): ⚠️ Vitest está configurado, pero aún no hay archivos de prueba (se crean en el TROZO 4).

### Nota sobre el puerto 3000

Se ha elegido el puerto **3000** porque es el puerto por defecto convencional en entornos de desarrollo **MERN** (MongoDB, Express, React, Node.js). No es un puerto reservado técnicamente, pero es ampliamente reconocido por la comunidad como el puerto estándar para servidores Express en desarrollo local, lo que facilita que cualquier compañero del equipo sepa en qué puerto encontrar la API sin necesidad de consultar documentación adicional. El valor se define en `server/.env.example` como `PORT=3000` y se lee desde `process.env.PORT` en `server/src/config/index.js`, con un valor por defecto de 3000 si la variable no está definida.

---

## TROZO 2 — Configuración y arranque ✅ COMPLETADO

### Archivos creados

| Archivo | Función |
|---|---|
| `server/src/config/index.js` | Lee `process.env.MONGODB_URI` y `process.env.PORT`. Exporta `{ PORT, MONGODB_URI }` y la función `connectDB()`, que llama a `mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })`. Si falta la URI o falla la conexión, muestra un mensaje claro sin revelar la URI y termina con `process.exit(1)`. |
| `server/src/controllers/health.js` | Exporta `getHealth(req, res)`. Comprueba que la conexión de Mongoose esté abierta (`readyState === 1`). Si no, devuelve 503 `{ status: 'error', db: 'down' }`. Si está abierta, ejecuta `mongoose.connection.db.command({ ping: 1 })` dentro de un try: si responde, devuelve 200 `{ status: 'ok', db: 'up' }`; si lanza error, devuelve 503. |
| `server/src/routes/health.js` | Crea un `Router()` de Express, registra `router.get('/', getHealth)` y exporta el router por defecto. |
| `server/src/middlewares/notFound.js` | Exporta `notFound(req, res, next)`. Tras el router, pasa a `next` un error con `status: 404` y mensaje `'Route not found'`. |
| `server/src/middlewares/errorHandler.js` | Exporta `errorHandler(err, req, res, next)`. Responde en JSON con `res.status(err.status || 500).json({ error: err.message })`, sin trazas de pila. |
| `server/src/app.js` | Crea la app con `express()`. Importa el router de `./routes/health.js` y lo monta con `app.use('/api/health', router)`. Luego monta `notFound` y finalmente `errorHandler`. Exporta `app` por defecto. |
| `server/src/server.js` | Punto de entrada. Importa `app` de `./app.js` y la configuración de `./config/index.js`. Comprueba la URI, espera `connectDB()` y, solo tras conectar, llama a `app.listen(PORT)` indicando el puerto por terminal. |

### Recorrido de la petición `GET /api/health`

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

### Recorrido de una ruta desconocida (`GET /api/no-existe`)

```
CLIENTE → GET http://localhost:3000/api/no-existe
  ▼
app.js → no coincide con /api/health
  ▼
middlewares/notFound.js → next(Object.assign(new Error('Route not found'), { status: 404 }))
  ▼
middlewares/errorHandler.js → res.status(404).json({ error: 'Route not found' })
```

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `npm run dev` (desde `server/`, con MongoDB activo): ✅ imprime "MongoDB connected" y "API listening on http://localhost:3000", proceso se queda abierto.
- `curl -i http://localhost:3000/api/health`: ✅ `200` con `{"status":"ok","db":"up"}`.
- `curl -i http://localhost:3000/api/no-existe`: ✅ `404` con JSON `{"error":"Route not found"}`.

---

## TROZO 3 — Health, 404 y errores ✅ COMPLETADO (implementado dentro del TROZO 2)

### Archivos creados

| Archivo | Función |
|---|---|
| `server/src/controllers/health.js` | Exporta `getHealth(req, res)`. Comprueba que la conexión de Mongoose esté abierta (`readyState === 1`). Si no, devuelve 503 `{ status: 'error', db: 'down' }`. Si está abierta, ejecuta `mongoose.connection.db.command({ ping: 1 })` dentro de un try: si responde, devuelve 200 `{ status: 'ok', db: 'up' }`; si lanza error, devuelve 503. |
| `server/src/routes/health.js` | Crea un `Router()` de Express, registra `router.get('/', getHealth)` y exporta el router por defecto. Conecta el controlador con la ruta `/api/health`. |
| `server/src/middlewares/notFound.js` | Exporta `notFound(req, res, next)`. Tras el router, pasa a `next` un error con `status: 404` y mensaje `'Route not found'`. |
| `server/src/middlewares/errorHandler.js` | Exporta `errorHandler(err, req, res, next)`. Manejador central de errores mejorado: valida que `err.status` sea un número entre 400 y 599 (500 por defecto), usa `err.message` o `"Internal Server Error"` por defecto, imprime el stack en consola solo si no es entorno de producción, y responde siempre con JSON válido `{ error: <string> }` sin revelar trazas al cliente. |

### Recorrido de la petición `GET /api/health`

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

### Recorrido de una ruta desconocida (`GET /api/no-existe`)

```
CLIENTE → GET http://localhost:3000/api/no-existe
  ▼
app.js → no coincide con /api/health
  ▼
middlewares/notFound.js → next(Object.assign(new Error('Route not found'), { status: 404 }))
  ▼
middlewares/errorHandler.js → res.status(404).json({ error: 'Route not found' })
```

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `npm run dev` (desde `server/`, con MongoDB activo): ✅ imprime "MongoDB connected" y "API listening on http://localhost:3000", proceso se queda abierto.
- `curl -i http://localhost:3000/api/health`: ✅ `200` con `{"status":"ok","db":"up"}`.
- `curl -i http://localhost:3000/api/no-existe`: ✅ `404` con JSON `{"error":"Route not found"}`.

---

---

## TROZO 4 — Pruebas con Vitest y Supertest

*(pendiente de implementar)*
