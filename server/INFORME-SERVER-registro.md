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

El servidor está montado y funcionando. `server.js` conecta a MongoDB al arrancar y luego llama a `app.listen(PORT)`. Una petición a `http://localhost:3000/api/health` recibe respuesta `200` con `{"status":"ok","db":"up"}`.

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `npm test` (desde `server/`): ⚠️ Vitest está configurado, pero aún no hay archivos de prueba (se crean en el TROZO 4).

### Nota sobre el puerto 3000

Se ha elegido el puerto **3000** porque es el puerto por defecto convencional en entornos de desarrollo **MERN** (MongoDB, Express, React, Node.js). No es un puerto reservado técnicamente, pero es ampliamente reconocido por la comunidad como el puerto estándar para servidores Express en desarrollo local, lo que facilita que cualquier compañero del equipo sepa en qué puerto encontrar la API sin necesidad de consultar documentación adicional. El valor se define en `server/.env.example` como `PORT=3000` y se lee desde `process.env.PORT` en `server/src/config/index.js`, con un valor por defecto de 3000 si la variable no está definida.

---

## TROZO 2 — Configuración y arranque ✅ COMPLETADO (Punto 2 implementado)

### Archivo modificado

| Archivo | Cambio |
|---|---|
| `server/src/config/index.js` | Reescrito como punto único de configuración y conexión a MongoDB. Exporta `PORT`, `MONGODB_URI` y `NODE_ENV`. Incluye `validateEnv()` para validar el entorno antes de conectar, y `connectDB()` con manejo seguro de errores sin filtrar la URI. |

### Diseño de `config/index.js`

| Elemento | Detalle |
|---|---|
| `PORT` | `process.env.PORT || 3000` |
| `MONGODB_URI` | `process.env.MONGODB_URI` |
| `NODE_ENV` | `process.env.NODE_ENV || 'development'` |
| `validateEnv()` | Comprueba que `MONGODB_URI` exista, empiece por `mongodb://` o `mongodb+srv://`, y que `PORT` sea un número válido (1-65535). Si falla, imprime mensaje genérico y `process.exit(1)`. |
| `connectDB()` | Llama a `validateEnv()`, luego `await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })`. En `catch`, imprime mensaje genérico sin revelar la URI y `process.exit(1)`. |
| `CONFIG_ERRORS` | Objeto exportado con claves `MISSING_URI`, `INVALID_URI`, `DB_CONNECTION_FAILED` para uso interno. |

### Seguridad y gestión de errores

- La URI de MongoDB **nunca se imprime por pantalla** ni se revela en mensajes de error.
- Los mensajes de error son genéricos: "falta la variable de entorno MONGODB_URI", "no es una URI de MongoDB válida", "Error conectando a MongoDB".
- Códigos de salida: siempre `process.exit(1)` en caso de fallo de configuración o conexión.

### Recorrido del arranque

```
CLIENTE / sistema → npm run dev
  ▼
server.js importa config/index.js
  ▼
config/index.js → validateEnv() (comprueba URI y PORT)
  ▼
config/index.js → connectDB() → mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  ▼
  ├─ Éxito → console.log('MongoDB connected') → server.js llama a app.listen(PORT)
  └─ Error → mensaje genérico sin URI → process.exit(1)
```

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
- `node --check src/config/index.js`: ✅ sintaxis JavaScript válida.
- `npm run dev` (desde `server/`, con MongoDB activo): ✅ imprime "MongoDB connected" y "API listening on http://localhost:3000", proceso se queda abierto.
- `npm test` (desde `server/`): ✅ `Test Files 2 passed (2)` y `Tests 2 passed (2)`.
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

## TROZO 4 — Pruebas con Vitest y Supertest ✅ COMPLETADO

### Archivos creados

| Archivo | Función |
|---|---|
| `server/tests/health.test.js` | Importa `it`, `expect`, `beforeAll`, `afterAll` de vitest, `request` de supertest, `mongoose` y `app` de `../src/app.js`. En `beforeAll` conecta a `mongodb://127.0.0.1:27017/cata_test`. En `afterAll` desconecta con `mongoose.disconnect()`. Prueba que `GET /api/health` devuelve `200` con `{ status: 'ok', db: 'up' }`. |
| `server/tests/healthDown.test.js` | Importa `it`, `expect` de vitest, `request` de supertest y `app` de `../src/app.js` **sin abrir conexión**. Exige que `GET /api/health` devuelva `503` con `{ status: 'error', db: 'down' }`. |

### Recorrido de la prueba correcta (`health.test.js`)

```
Vitest ejecuta beforeAll
  ▼
mongoose.connect('mongodb://127.0.0.1:27017/cata_test')
  ▼
request(app).get('/api/health')
  ▼
app.js → router.get('/', getHealth)
  ▼
controllers/health.js → mongoose.connection.db.command({ ping: 1 })
  ▼
MongoDB responde → res.status(200).json({ status: 'ok', db: 'up' })
  ▼
supertest verifica status 200 y cuerpo exacto
  ▼
afterAll: mongoose.disconnect()
```

### Recorrido de la prueba de error (`healthDown.test.js`)

```
Vitest ejecuta el test
  ▼
request(app).get('/api/health')  (sin conexión previa)
  ▼
app.js → router.get('/', getHealth)
  ▼
controllers/health.js → mongoose.connection.readyState !== 1
  ▼
Sin conexión abierta → res.status(503).json({ status: 'error', db: 'down' })
  ▼
supertest verifica status 503 y cuerpo exacto
```

### Comprobaciones realizadas

- `npm test` (desde `server/`, con MongoDB activo en `127.0.0.1:27017`): ✅ `Test Files 2 passed (2)` y `Tests 2 passed (2)`.
- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.

### Prerrequisitos

- MongoDB activo en `127.0.0.1:27017`.
- Express no necesita estar arrancado (supertest usa la app en memoria).
- La BD `cata_test` se crea automáticamente al conectar.

---

## Modelo `User` (Mongoose)

### Archivo creado

| Archivo | Función |
|---|---|
| `server/src/models/User.js` | Esquema y modelo de Mongoose para usuarios de FutLobby. Incluye validaciones, índices únicos, virtual `skillLevelLabel` y `pre('save')` para hashear la contraseña con `bcryptjs`. |

### Diseño del esquema

| Campo | Tipo | Requisitos |
|---|---|---|
| `name` | String | `required: true`, `trim: true` |
| `username` | String | `required: true`, `unique: true`, `trim: true`, `lowercase: true` |
| `email` | String | `required: true`, `unique: true`, `lowercase: true`, `trim: true`, `match` con regex válido |
| `password` | String | `required: true`, `select: false` |
| `isGoalkeeper` | Boolean | `default: false` (opcional) |
| `skillLevel` | Number | opcional, `min: 1`, `max: 10` |
| `skillLevelLabel` | virtual | solo lectura: 1-3 'principiante', 4-7 'intermedio', 8-10 'avanzado' |
| `timestamps` | — | `createdAt`, `updatedAt` |

### Middleware `pre('save')`

Si el campo `password` se modificó o es nuevo, se hashea automáticamente con `bcryptjs.hash(password, 10)` antes de guardar. Si no se tocó la contraseña, no hace nada.

### Dependencia añadida

- `bcryptjs` (versión pura JavaScript, sin compilación nativa) instalada en `server/package.json`.

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `node --check src/models/User.js`: ✅ sintaxis JavaScript válida.
- `npm test`: ✅ 2 tests pasados (no rompe las pruebas existentes).

---

## Pruebas de verificación manual (realizadas en terminal)

Estas pruebas se ejecutaron directamente en la terminal del desarrollador para validar el comportamiento de punto a punto del servidor.

### 1. Parar MongoDB y ejecutar pruebas

**Comando:** `sudo systemctl stop mongodb`

| Prueba | Resultado observado | Estado |
|---|---|---|
| `npx vitest run tests/health.test.js` | Falló con timeout en `beforeAll` (no puede conectar a MongoDB) | ✅ Esperado |
| `npx vitest run tests/healthDown.test.js` | Pasó: `503 { status: 'error', db: 'down' }` | ✅ Correcto |

**Comando:** `sudo systemctl start mongodb` (para restaurar el servicio)

### 2. Cambiar temporalmente el código a `status(201)` en el controlador

**Comando:** `sed -i 's/status(200)/status(201)/' src/controllers/health.js`

| Prueba | Resultado observado | Estado |
|---|---|---|
| `npm test` | Falló: `expected 200 "OK", got 201 "Created"` | ✅ Correcto (la prueba detecta el cambio) |

**Comando:** `sed -i 's/status(201)/status(200)/' src/controllers/health.js` (revertido)

### 3. Falta `MONGODB_URI` en el entorno

**Comando:** `mv .env .env.bak && node --env-file-if-exists=.env src/server.js; echo "exit=$status"`

| Resultado observado | Estado |
|---|---|
| `Error: falta la variable de entorno MONGODB_URI. Copia server/.env.example a server/.env y rellena los valores.`<br>`exit=1` | ✅ Correcto: mensaje claro y salida con código 1 |

**Comando:** `mv .env.bak .env` (restaurado)

### 4. URI inválida (puerto incorrecto)

**Comando:** `env MONGODB_URI=mongodb://127.0.0.1:27018/cata node --env-file-if-exists=.env src/server.js; echo "exit=$status"`

| Resultado observado | Estado |
|---|---|
| `Error conectando a MongoDB. Comprueba que la URI es correcta y que el servidor de MongoDB está activo.`<br>`exit=1` | ✅ Correcto: mensaje claro sin revelar la URI, salida con código 1 |

### 5. Arranque correcto y pruebas HTTP con `curl`

**Comando:** `npm run dev` (con MongoDB activo)

| Salida observada | Estado |
|---|---|
| `MongoDB connected`<br>`API listening on http://localhost:3000` | ✅ Correcto |

**Pruebas con `curl -i`:**

| Endpoint | Código | Cuerpo observado | Estado |
|---|---|---|---|
| `GET /api/health` | `200 OK` | `{"status":"ok","db":"up"}` | ✅ Correcto |
| `GET /api/no-existe` | `404 Not Found` | `{"error":"Route not found"}` (JSON) | ✅ Correcto |
| `POST /api/health` | `404 Not Found` | `{"error":"Route not found"}` (JSON) | ✅ Correcto (solo existe GET) |

### 6. Verificación de variables de entorno

| Archivo | Presente | Comentario |
|---|---|---|
| `server/.env` | ✅ | Copia local para el ordenador del desarrollador |
| `server/.env.example` | ✅ | Sin valores reales, sirve de plantilla |
| Raíz `.gitignore` | ✅ | Contiene `node_modules/` y `.env` |

---

## Estado final para commit

Todos los archivos del servidor están creados, verificados y documentados:

| Área | Archivos | Estado |
|---|---|---|
| Proyecto | `package.json`, `package-lock.json`, `eslint.config.js`, `.env.example`, `.env` | ✅ |
| Decisiones | `DECISIONES.md` (raíz) | ✅ |
| Configuración | `src/config/index.js` | ✅ |
| Arranque | `src/server.js`, `src/app.js` | ✅ |
| Rutas | `src/routes/health.js` | ✅ |
| Controladores | `src/controllers/health.js` | ✅ |
| Middlewares | `src/middlewares/notFound.js`, `src/middlewares/errorHandler.js` | ✅ |
| Modelos | `src/models/User.js` (esquema de usuario con hasheo de contraseña) | ✅ |
| Pruebas | `tests/health.test.js`, `tests/healthDown.test.js` | ✅ |
| Documentación | `INFORME-SERVER.md`, `README.md` | ✅ |
| Linter | `npm run lint` | ✅ Sin problemas |
| Pruebas | `npm test` | ✅ 2 tests pasados |

- Archivos creados: src/routes/auth.js, src/controllers/auth.controller.js, src/middlewares/validateRegister.js
  Recorrido de la petición POST /api/auth/register
  Comprobaciones: npm run lint, node --check, npm test
