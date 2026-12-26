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

## 2026-12-13 · #130 Asociar un polideportivo a un partido

- Modelo canónico (opción `docs/mapa-datos.md`): polideportivo, pista, partido, inscripción y pago
  como entidades separadas, enlazadas por referencias (`ObjectId`).
- Al crear un partido, el organizador selecciona un polideportivo de la lista. Si no aparece
  ninguno disponible, el formulario permite registrar uno nuevo con nombre, dirección y ciudad,
  para que los propios usuarios completen el catálogo sin que el equipo tenga que introducir los
  datos manualmente.
- El código normaliza el nombre a minúsculas antes de guardarlo, de modo que las mayúsculas no
  creen duplicados. Si ya existe un polideportivo con ese nombre normalizado, se rechaza el
  registro y se muestra el mensaje: «Ya existe este polideportivo».
- Aportación del equipo: eligió el modelo de entidades separadas y el registro por los propios
  usuarios cuando no hay polideportivos disponibles. Se asume que los usuarios escribirán bien el
  nombre; la normalización evita duplicados por mayúsculas/minúsculas.

## 2026-12-15 · #130 Implementación (Sprint 3)

- Modelo `Polideportivo` (`server/src/models/Polideportivo.js`): `nombre` (trim, único, normalizado
  a minúsculas en `pre('save')`), `direccion`, `ciudad`, `disponible` (Boolean, default `true`).
- Rutas protegidas con `authenticate`: `POST /api/polideportivos` (crear) y `GET /api/polideportivos`
  (listar solo `{ disponible: true }`). Duplicado por nombre normalizado responde 409 con el mensaje
  exacto «Ya existe este polideportivo».
- Campo `polideportivo` (`ObjectId` ref `Polideportivo`, `required: true`) en el esquema de `Partido`.
  Al crear un partido, el servidor comprueba con `Polideportivo.findById()` que exista y que
  `disponible === true` (400 si no existe o no está disponible). La respuesta 201 incluye
  `.populate('polideportivo', 'nombre direccion ciudad')`.
- Endpoint `GET /api/partidos/:id` (autenticado) que devuelve el partido con el polideportivo
  poblado (`nombre`, `direccion`, `ciudad`).
- Frontend `CrearPartido.jsx` conectado a la API real: carga polideportivos al montar, registra uno
  nuevo vía `POST /api/polideportivos`, envía la referencia `ObjectId` al crear el partido y muestra
  los errores del backend (incluido «Ya existe este polideportivo»). El subformulario de nuevo
  polideportivo no está anidado dentro del `<form>` principal.

## 2026-12-13 · Alcance del MVP

- Por ahora quedan fuera del MVP la reserva de pistas dentro de la aplicación y el *matchmaking*
  basado en inteligencia artificial. La asignación de niveles se basará en filtros simples
  elegidos por el propio usuario.

## 2026-12-13 · Plataforma de despliegue

- Todavía no se ha decidido la plataforma de despliegue. De momento, el único entorno disponible
  es el local. Vercel o Netlify para el frontend, Render para el backend y MongoDB Atlas para la
  base de datos son opciones barajadas, no decisiones: ninguna está decidida ni contratada.

## 2026-12-13 · Pago del MVP

- El pago del MVP se realizará mediante Stripe en modo de pruebas. Futlobby no custodiará
  directamente el dinero de los usuarios: la pasarela gestionará cobros y devoluciones según su
  funcionamiento.

## 2026-12-13 · Financiación inicial

- Si es posible, la puesta en marcha se financiará con *bootstrapping*: 800 € aportados entre los
  cuatro integrantes —200 € por persona— para infraestructura inicial, marketing de lanzamiento,
  registro de marca y contingencias. No se ha asegurado financiación externa.

## 2026-12-13 · Calendario del proyecto

- El calendario válido es el de la wiki: 9 sprints, del 27/11 al 11/2, y defensa final el 12/2.
  La planificación anterior de 6 sprints del presupuesto queda sustituida; sus costes en euros
  quedan pendientes de recalcular.

## 2026-12-15 · #131 Protección CSRF (Sprint 3)

- Dependencia nueva del servidor: `csrf-csrf` (patrón double-submit cookie). Se declara en `server/package.json` y se instala.
- Middleware `server/src/middlewares/csrf.js`: usa `doubleCsrf({...})` de `csrf-csrf` con `getSecret` derivado de `JWT_SECRET`, `getSessionIdentifier` desde la cookie `sid`, cookie `csrf` con `SameSite=Strict` y `httpOnly`, y lectura del token por cabecera `X-CSRF-Token`.
- `server/src/app.js`: `GET /api/csrf-token` expone el token y queda exenta del middleware; `doubleCsrfProtection` se aplica después, protegiendo solo métodos mutantes (POST/PUT/PATCH/DELETE).
- `asegurarSid` garantiza la cookie `sid` antes de la validación CSRF.
- Cliente `client/src/api.js`: no se modificó en este trozo (las peticiones del navegador aún no envían el token; se deja para una funcionalidad posterior).
- Tests del servidor: se añade `server/tests/helpers/csrf.js` que obtiene el token vía `GET /api/csrf-token` y lo reenvía con las cookies en cada petición mutante, manteniendo la protección real (sin token → 403).
- Ajustes preexistentes revelados al activar CSRF: `validatePartido.js` y `partido.controller.js` usan `título` (con acento) de forma consistente con el modelo; `listarPartidos.test.js` crea un `Polideportivo` con nombre único para evitar `duplicate key`.

## 2026-12-15 · Consulta de partidos creados por el organizador (Sprint 3)

- Endpoint: GET /api/partidos (consulta) y POST /api/partidos (creación, ya existente).
- Arquitectura backend: ruta (partido.js) → controlador (partido.controller.js) → modelo (Partido.js).
- Autenticación: reutiliza middleware authenticate (cookie JWT); filtra por organizador = req.user.id;
  populate('organizador', 'name email'); ordena por fecha y hora ascendente (más próxima primero).
- Respuesta exitosa: 200 con { partidos: [...] }; cada partido incluye id, título, fecha, hora,
  modalidad, precio, maximoJugadores y organizador. El precio se formatea a 2 decimales para mostrar
  correctamente euros.
- Errores: 401 si la sesión no es válida o caducada; 500 gestionado por errorHandler.
- Frontend: client/src/api.js con obtenerMisPartidos() (fetch con credentials: 'include');
  componente client/src/PartidosCreados.jsx con estados de carga, vacío y error; integrado en App.jsx
  con <PrivateRoute> y botón "Mis partidos".
- Pruebas: server/tests/partidos/listarPartidos.test.js (3 pruebas) y
  client/src/PartidosCreados.test.jsx (5 pruebas).

## 2026-12-15 · #131 Protección CSRF — falso positivo de CodeQL

- Alerta: CodeQL `js/missing-token-validation` en `server/src/app.js:20` (`cookieParser()`).
- Estado: falso positivo, acordado por el equipo y reportado como tal.
- Justificación: la protección CSRF está implementada de forma real y verificable con `csrf-csrf`
  (patrón double-submit cookie) en `server/src/middlewares/csrf.js` y aplicada en
  `server/src/app.js:45` mediante `doubleCsrfProtection`, tras `asegurarSid` (app.js:41). El endpoint
  `GET /api/csrf-token` (app.js:42-44) expone el token y queda exento de la protección al ser GET.
- Motivo de la alerta: el análisis estático de CodeQL no rastrea la validación del token CSRF a través
  del límite de módulo (`csrf.js`), por lo que no vincula `cookieParser()` con `doubleCsrfProtection`.
- Decisión del equipo: no se modifica el código. La protección se comprueba con tests
  (`server/tests/helpers/csrf.js`: sin token → 403) y con `npm test` / `npm run lint` limpios.

## 2026-12-26 · Detalle de partido y campos de disponibilidad (Sprint 4)

- Modelo Partido: se añaden `estado` (String, enum ['abierta','completa','cancelada'], default 'abierta') y `plazasOcupadas` (Number, default 0, min 0).
- Endpoint detalle: GET /api/partidos/:id (ya existente, autenticado) devuelve además `estado` y `plazasOcupadas`.
- Endpoint listado público: GET /api/partidos/publicos incluye `estado` y `plazasOcupadas` en cada partido.
- Frontend: client/src/api.js con obtenerPartido(id); componente client/src/PartidoDetalle.jsx con estados de carga, error (partido no encontrado o no disponible) y éxito; integrado en App.jsx navegando desde PartidosPublicos al clic en una tarjeta.
- Si el partido no existe (404) o su estado no es 'abierta', se muestra un mensaje y no se presenta información del partido.
- Pruebas: server/tests/partidos/obtenerPartido.test.js (ampliar con nuevos campos) y client/src/PartidoDetalle.test.jsx.

## 2026-12-26 · Envío de token CSRF desde el cliente (Sprint 4)

- Función `obtenerTokenCsrf()` en `client/src/api.js`: llama a `GET /api/csrf-token`, guarda el token en memoria y lo reenvía en la cabecera `X-CSRF-Token` de cada petición mutante (POST/PUT/PATCH/DELETE), junto con `credentials: 'include'` para las cookies.
- Función centralizada `fetchConCsrf()` que gestiona la obtención del token y el envío de la cabecera en todas las peticiones mutantes.
- Las funciones `registerUser`, `loginUser`, `logoutUser`, `crearPartido` y `registrarPolideportivo` usan `fetchConCsrf`.
- Las peticiones de solo lectura (`obtenerPolideportivos`, `obtenerMisPartidos`, `obtenerPartidosPublicos`, `obtenerPartido`) no envían el token CSRF (CSRF solo protege métodos mutantes).
- Pruebas: `client/src/api.test.jsx` y actualización de `Register.test.jsx`, `Login.test.jsx` y `CrearPartido.test.jsx` para mockear `GET /api/csrf-token`.

## 2026-12-26 · Listado de partidos públicos (Sprint 4)

- Endpoint: GET /api/partidos/publicos (autenticado con cookie JWT, reutiliza middleware authenticate).
- Arquitectura backend: ruta (partido.js) → controlador (partido.controller.js → listarPartidosPublicos) → modelo (Partido.js).
- Sin filtro por organizador: devuelve todos los partidos creados, ordenados por fecha y hora ascendente (más próxima primero).
- Cada partido incluye: id, título, fecha, hora, modalidad, precio, maximoJugadores, organizador (populado name email) y polideportivo (populado nombre direccion ciudad).
- No se añade el campo estado ni colección de inscripción en este MVP; "disponibles" = todos los partidos creados. El filtrado de partidos queda pendiente para otro compañero más tarde.
- Frontend: client/src/api.js con obtenerPartidosPublicos(); componente client/src/PartidosPublicos.jsx con estados de carga, vacío, error y reintento; integrado en App.jsx.
- Pruebas: server/tests/partidos/listarPartidosPublicos.test.js y client/src/PartidosPublicos.test.jsx.
