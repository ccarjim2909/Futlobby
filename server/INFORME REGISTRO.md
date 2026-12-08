# Informe del registro de usuarios — Futlobby (Sprint 1, Issue #3)

Documento vivo que registra la implementación del registro de usuarios, la función de cada archivo y el recorrido de las peticiones `POST /api/auth/register`. Sirve de apoyo para el review del equipo.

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

### Seguridad

- El campo `password` tiene `select: false`, por lo que nunca se devuelve en consultas de Mongoose por defecto.
- La contraseña se almacena hasheada con bcryptjs, nunca en texto plano.

### Dependencia añadida

- `bcryptjs` (versión pura JavaScript, sin compilación nativa) instalada en `server/package.json`.

### Comprobaciones realizadas

- `npm run lint` (desde `server/`): ✅ sin problemas de ESLint.
- `node --check src/models/User.js`: ✅ sintaxis JavaScript válida.
- `npm test`: ✅ 2 tests pasados (no rompe las pruebas existentes).

---

## Validación de entrada (`validateRegister.js`)

### Archivo creado

| Archivo | Función |
|---|---|
| `server/src/middlewares/validateRegister.js` | Middleware dedicado que valida los datos de entrada del registro con JavaScript puro, sin dependencias nuevas. |

### Reglas de validación

1. **Campos obligatorios**: `name`, `username`, `email`, `password`. Si falta alguno, responde `400` con mensaje descriptivo.
2. **Formato de email**: debe coincidir con la regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. Si no es válido, responde `400`.
3. **Política de contraseña**: al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial. Si no cumple, responde `400`.

Los errores se delegan al sistema de manejo de errores de Express mediante `next(error)` con `error.status = 400`.

---

## Ruta de registro (`auth.js`)

### Archivo creado

| Archivo | Función |
|---|---|
| `server/src/routes/auth.js` | Router de Express que expone `POST /api/auth/register`. Aplica el middleware `validateRegister` y luego llama al controlador `register`. Mantiene la separación entre ruta, controlador y modelo. |

### Recorrido de la petición

```
CLIENTE → POST http://localhost:3000/api/auth/register
  ▼
app.js → app.use('/api/auth', authRouter)
  ▼
routes/auth.js → router.post('/register', validateRegister, register)
  ▼
middlewares/validateRegister.js → valida campos obligatorios, email y contraseña
  ▼
controllers/auth.controller.js → register(req, res, next)
```

---

## Controlador de registro (`auth.controller.js`)

### Archivo creado / modificado

| Archivo | Función |
|---|---|
| `server/src/controllers/auth.controller.js` | Exporta `register(req, res, next)`. Gestiona duplicados de email y username, crea el usuario, hashea la contraseña y responde `201` sin devolver `password`. |

### Lógica del controlador

1. Normaliza `email` y `username` a minúsculas antes de buscar duplicados (coincide con `lowercase: true` del modelo).
2. Consulta previa con `User.findOne()` para email y username. Si existen, responde `409` con mensaje descriptivo.
3. Crea el usuario con `new User(req.body)`.
4. Envuelve `user.save()` en `try/catch`:
   - Error `E11000` (duplicado de MongoDB, red de seguridad ante condiciones de carrera) → `next(error, status 409)`.
   - `ValidationError` de Mongoose → `next(error, status 400)`.
   - Otros errores → delega al `errorHandler`.
5. Responde `201` con `{ message: 'Usuario registrado correctamente' }`. Nunca devuelve el documento del usuario, por lo que `password` no viaja en la respuesta.

### Respuesta exitosa

- Código: `201 Created`
- Cuerpo: `{ "message": "Usuario registrado correctamente" }`
- El campo `password` **nunca se devuelve** (gracias a `select: false` en el modelo y porque el controlador no envía el documento).

---

## Pruebas automatizadas de registro

### Archivo creado

| Archivo | Función |
|---|---|
| `server/tests/auth/register.test.js` | Pruebas de integración con Vitest y Supertest para `POST /api/auth/register`. Conecta a `cata_test` y limpia la colección `users` antes de cada prueba (`beforeEach`). |

### Casos probados

| Caso | Resultado esperado |
|---|---|
| Registro válido | `201`, cuerpo `{ message }`, sin `password`, y documento creado en MongoDB |
| Campos obligatorios faltantes | `400` con `error` |
| Email inválido | `400` con `error` |
| Contraseña débil | `400` con `error` |
| Email duplicado | `409` con `error` |
| Username duplicado | `409` con `error` |

### Aislamiento de datos

`beforeEach` ejecuta `await User.deleteMany({})` para limpiar la colección `users` antes de cada prueba, evitando dependencias entre ellas.

---

## Estado final para commit (parte registro)

| Área | Archivos | Estado |
|---|---|---|
| Rutas | `src/routes/auth.js` | ✅ |
| Controladores | `src/controllers/auth.controller.js` | ✅ |
| Middlewares | `src/middlewares/validateRegister.js` | ✅ |
| Modelos | `src/models/User.js` (esquema de usuario con hasheo de contraseña) | ✅ |
| Pruebas | `tests/auth/register.test.js` | ✅ |
| Documentación | `INFORME REGISTRO.md` | ✅ |
| Linter | `npm run lint` | ✅ Sin problemas |
| Pruebas | `npm test` | ✅ 6 tests de registro pasados |
