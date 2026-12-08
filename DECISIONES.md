# Decisiones técnicas aprobadas — Futlobby

## 2026-12-01 · #3 Servidor (Sprint 1)

- Stack: Node.js + Express + Mongoose, JavaScript con ES modules (`"type": "module"`).
- `server/` y `client/` son proyectos npm independientes, cada uno con su `package.json` y `package-lock.json`.
- Configuración centralizada en `server/src/config/` (variables de entorno y conexión a MongoDB).
- Una sola conexión de Mongoose compartida; BD de desarrollo `cata`, BD de pruebas `cata_test`.
- `app.js` exporta la app Express sin escuchar; `server.js` conecta primero y luego llama a `app.listen(port)`.
- Puerto 3000 por defecto; `.env` y `node_modules/` en `.gitignore`; `.env.example` sin valores reales.

2026-12-07 · #3 Servidor (Sprint 1) · Registro de usuarios
- Endpoint: POST /api/auth/register
- Arquitectura backend: ruta (auth.js) → controlador (auth.controller.js) → modelo (User.js)
- Validación backend: middleware dedicado (server/src/middlewares/validateRegister.js) con JavaScript puro, sin dependencias nuevas
- Duplicados backend: consulta previa con User.findOne() para email y username, respuesta 409 si existen
- Contraseña backend: política mínima (8 caracteres, 1 mayúscula, 1 minúscula, 1 número, 1 especial), hasheada con bcryptjs en pre('save') del modelo
- Respuesta exitosa backend: 201 con { message: 'Usuario registrado correctamente' }, sin devolver password
- app.js: se añadió express.json() para parsear cuerpos JSON en las peticiones
- Sin autenticación/JWT en este punto (se deja para una funcionalidad posterior)

2026-12-07 · #3 Cliente (Sprint 1) · Registro de usuarios
- Endpoint consumido: POST /api/auth/register mediante fetch desde client/src/api.js
- Arquitectura frontend: componente Register.jsx con validación en cliente, estado de carga, mensajes de error del backend y confirmación de éxito
- URL base: constante en client/src/api.js con valor por defecto '/api/auth/register' (usa el proxy de Vite ya configurado en vite.config.js)
- Integración en App.jsx: botón "Crear cuenta" que monta <Register />
- Pruebas: client/src/Register.test.jsx con 8 pruebas (renderizado, validación, envío, éxito, duplicado, error de red)
- Sin variables de entorno ni configuración especial de Vite para la URL del registro

2026-12-08 · #127 Registro de usuarios (Sprint 2)
- Esquema de usuario (opción C): se mantienen name, username, email, password
  (aprobados en Sprint 1) y se añaden ciudad, nivel y disponibilidadPortero
  definidos en 02-viabilidad-tecnica.md. Se eliminan isGoalkeeper y skillLevel
  (sin usar) y su virtual asociado skillLevelLabel.
  - ciudad: String, requerida, trim.
  - nivel: String, requerida, enum ['Principiante', 'Intermedio', 'Avanzado'].
  - disponibilidadPortero: String, requerida, enum ['si', 'no', 'si_es_necesario'].
- Checkbox legal RGPD (opción A): campo acceptedTerms (boolean, debe ser true)
  validado en formulario React y en validateRegister.js.
- Protección contra asignación masiva (opción A): el controlador extrae
  explícitamente solo los campos permitidos de req.body antes de
  new User(...).
- express.json({ limit: '10kb' }) (opción A) en server/src/app.js.
- helmet (opción A): se instala como dependencia de server/ y se aplica en
  app.js para cabeceras de seguridad y ocultar X-Powered-By.
- Endpoint: POST /api/auth/register (sin cambios).
- Respuesta exitosa: 201 con { message: 'Usuario registrado correctamente' },
  sin devolver password. Incluye cabecera Location: /api/users/:id.

2026-12-08 · #127 Inicio de sesión (Sprint 2)
- Endpoints: POST /api/auth/login y POST /api/auth/logout.
- Arquitectura backend: ruta (auth.js) → controlador (auth.controller.js) → modelo (User.js).
- Autenticación: JWT firmado con jsonwebtoken utilizando JWT_SECRET, expiración JWT_EXPIRES_IN,
  cifrado con AES-256-GCM (módulo nativo crypto de Node.js) antes de guardarlo en la cookie
  HttpOnly, SameSite=Strict y secure siempre activado.
- Middleware de autenticación: server/src/middlewares/auth.js lee el JWT de la cookie, lo verifica
  y anexa req.user; las rutas privadas devuelven 401 si la cookie falta o el JWT es inválido/caducado.
- Contraseña: se busca el usuario por email y se compara la contraseña recibida con el hash
  almacenado usando bcryptjs (compare).
- Cierre de sesión: POST /api/auth/logout elimina la cookie de sesión.
- Ruta privada de ejemplo: GET /api/auth/me devuelve los datos del usuario autenticado.
- Dependencias nuevas del servidor: jsonwebtoken y cookie-parser.
- Variables de entorno: JWT_SECRET (valor por defecto solo en desarrollo; error si falta en
  producción) y JWT_EXPIRES_IN (por defecto 1d), documentados en server/.env.example sin valores
  reales.
